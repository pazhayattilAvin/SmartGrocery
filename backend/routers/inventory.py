from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from typing import List, Optional
from datetime import date, timedelta
from database import get_db
from models.models import Inventory, GroceryItem, ExpiryTracking, Notification
from schemas.schemas import InventoryCreate, InventoryUpdate, InventoryOut
from auth import get_current_user

router = APIRouter(prefix="/inventory", tags=["Inventory"])


def compute_status(expiry_date, days_remaining):
    if expiry_date:
        today = date.today()
        diff = (expiry_date - today).days
        if diff < 0: return "expired"
        if diff <= 2: return "expiring_soon"
        if diff <= 7: return "use_soon"
    if days_remaining is not None:
        if days_remaining <= 0: return "depleted"
        if days_remaining <= 2: return "low"
    return "fresh"


# ── IMPORTANT: literal routes MUST come before /{inv_id} ─────────────────────

@router.get("/summary")
def inventory_summary(user=Depends(get_current_user), db: Session = Depends(get_db)):
    """Summary stats — called by Dashboard. Must be before /{inv_id}."""
    today = date.today()
    all_inv = db.query(Inventory).filter(Inventory.user_id == user.id).all()
    expiring = [i for i in all_inv if i.expiry_date and 0 <= (i.expiry_date - today).days <= 3]
    expired  = [i for i in all_inv if i.expiry_date and (i.expiry_date - today).days < 0]
    fresh    = len(all_inv) - len(expiring) - len(expired)
    categories = {}
    for inv in all_inv:
        cat = inv.item.category_id if inv.item else 0
        categories[cat] = categories.get(cat, 0) + 1
    return {
        "total_items":   len(all_inv),
        "expiring_soon": len(expiring),
        "expired":       len(expired),
        "fresh":         max(fresh, 0),
        "categories":    categories,
    }


@router.get("/", response_model=List[dict])
def get_inventory(user=Depends(get_current_user), db: Session = Depends(get_db)):
    items = db.query(Inventory).options(joinedload(Inventory.item)).filter(
        Inventory.user_id == user.id
    ).order_by(Inventory.expiry_date.asc().nullslast()).all()
    result = []
    for inv in items:
        today = date.today()
        days_rem = None
        if inv.expiry_date:
            days_rem = (inv.expiry_date - today).days
        status = compute_status(inv.expiry_date, days_rem)
        result.append({
            "id": inv.id, "item_id": inv.item_id,
            "item_name": inv.item.name if inv.item else "Unknown",
            "brand": inv.item.brand if inv.item else None,
            "category": inv.item.category_id if inv.item else None,
            "image_url": inv.item.image_url if inv.item else None,
            "quantity": inv.quantity, "unit": inv.unit or (inv.item.unit if inv.item else "pcs"),
            "purchase_date": str(inv.purchase_date) if inv.purchase_date else None,
            "expiry_date": str(inv.expiry_date) if inv.expiry_date else None,
            "days_remaining": days_rem,
            "status": status, "location": inv.location,
            "estimated_depletion_date": str(inv.estimated_depletion_date) if inv.estimated_depletion_date else None,
        })
    return result


@router.post("/", response_model=dict)
def add_to_inventory(payload: InventoryCreate, user=Depends(get_current_user), db: Session = Depends(get_db)):
    item = db.query(GroceryItem).filter(GroceryItem.id == payload.item_id).first()
    if not item:
        raise HTTPException(404, "Item not found")
    expiry = payload.expiry_date
    if not expiry and item.avg_shelf_life_days:
        expiry = date.today() + timedelta(days=item.avg_shelf_life_days)
    inv = Inventory(
        user_id=user.id,
        item_id=payload.item_id,
        quantity=payload.quantity,
        unit=payload.unit or item.unit,
        purchase_date=payload.purchase_date or date.today(),
        expiry_date=expiry,
        location=payload.location or "pantry",
        notes=payload.notes,
        auto_synced=False
    )
    db.add(inv)
    db.commit()
    db.refresh(inv)
    if expiry:
        db.add(ExpiryTracking(
            inventory_id=inv.id, user_id=user.id,
            item_name=item.name, expiry_date=expiry
        ))
        days = (expiry - date.today()).days
        if days <= 3:
            db.add(Notification(
                user_id=user.id,
                title=f"⚠️ {item.name} expiring soon!",
                message=f"{item.name} will expire in {days} day(s). Use it before it goes to waste.",
                type="expiry", priority="high"
            ))
    db.commit()
    return {"id": inv.id, "message": "Added to inventory", "status": "success"}


@router.put("/{inv_id}", response_model=dict)
def update_inventory(inv_id: int, payload: InventoryUpdate, user=Depends(get_current_user), db: Session = Depends(get_db)):
    inv = db.query(Inventory).filter(Inventory.id == inv_id, Inventory.user_id == user.id).first()
    if not inv:
        raise HTTPException(404, "Inventory item not found")
    if payload.quantity  is not None: inv.quantity   = payload.quantity
    if payload.expiry_date is not None: inv.expiry_date = payload.expiry_date
    if payload.status    is not None: inv.status     = payload.status
    if payload.notes     is not None: inv.notes      = payload.notes
    db.commit()
    return {"message": "Updated", "status": "success"}


@router.delete("/{inv_id}")
def delete_inventory(inv_id: int, user=Depends(get_current_user), db: Session = Depends(get_db)):
    inv = db.query(Inventory).filter(Inventory.id == inv_id, Inventory.user_id == user.id).first()
    if not inv: raise HTTPException(404, "Not found")
    db.delete(inv)
    db.commit()
    return {"message": "Removed"}
