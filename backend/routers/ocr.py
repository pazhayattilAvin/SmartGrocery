from fastapi import APIRouter, Depends, UploadFile, File
from sqlalchemy.orm import Session
from database import get_db
from models.models import GroceryItem, Inventory
from auth import get_current_user
from datetime import date, timedelta
import random

router = APIRouter(prefix="/ocr", tags=["Bill Digitization"])

# Simulated OCR - maps common bill keywords to grocery items
BILL_KEYWORD_MAP = {
    "milk": ["milk", "amul milk", "full cream milk"],
    "bread": ["bread", "whole wheat bread", "brown bread"],
    "egg": ["eggs", "egg tray", "white eggs"],
    "rice": ["rice", "basmati rice", "raw rice"],
    "dal": ["toor dal", "moong dal", "masoor dal"],
    "oil": ["sunflower oil", "groundnut oil", "refined oil"],
    "sugar": ["sugar", "brown sugar"],
    "tea": ["tea powder", "green tea", "masala tea"],
    "coffee": ["coffee powder", "instant coffee"],
    "butter": ["butter", "amul butter", "unsalted butter"],
    "paneer": ["paneer", "cottage cheese"],
    "curd": ["curd", "yogurt", "dahi"],
    "tomato": ["tomatoes", "cherry tomatoes"],
    "onion": ["onions", "red onions"],
    "potato": ["potatoes", "baby potatoes"],
    "banana": ["bananas", "ripe bananas"],
    "apple": ["apples", "red apples"],
    "chicken": ["chicken", "boneless chicken"],
    "atta": ["atta", "wheat flour", "chakki atta"],
    "soap": ["bath soap", "detergent soap"],
}

@router.post("/scan-bill")
async def scan_bill(
    file: UploadFile = File(...),
    user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Simulate OCR bill scanning — extracts items and quantities from uploaded bill."""
    content = await file.read()
    # Simulate extraction by randomly picking items
    extracted = []
    for keyword, variants in random.sample(list(BILL_KEYWORD_MAP.items()), min(6, len(BILL_KEYWORD_MAP))):
        qty = round(random.uniform(0.5, 3), 1)
        price = round(random.uniform(20, 200), 2)
        extracted.append({
            "item_name": random.choice(variants).title(),
            "quantity": qty,
            "unit": "kg" if keyword in ["rice", "dal", "atta", "sugar", "potato", "onion", "tomato"] else "pcs",
            "price": price,
            "confidence": round(random.uniform(0.82, 0.99), 2)
        })
    return {
        "filename": file.filename,
        "status": "success",
        "extracted_items": extracted,
        "total_detected": len(extracted),
        "message": f"Successfully extracted {len(extracted)} items from bill"
    }

@router.post("/confirm-bill-items")
def confirm_bill_items(
    items: list,
    user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """After OCR extraction, confirm and add items to inventory."""
    added = []
    for item_data in items:
        # Try to match to a real grocery item
        matched = db.query(GroceryItem).filter(
            GroceryItem.name.ilike(f"%{item_data.get('item_name', '')}%")
        ).first()
        if matched:
            inv = Inventory(
                user_id=user.id, item_id=matched.id,
                quantity=item_data.get("quantity", 1),
                unit=item_data.get("unit", matched.unit),
                purchase_date=date.today(),
                expiry_date=date.today() + timedelta(days=matched.avg_shelf_life_days or 7),
                auto_synced=True, location="pantry"
            )
            db.add(inv)
            added.append(matched.name)
    db.commit()
    return {"added": added, "count": len(added), "message": f"{len(added)} items added to inventory"}
