from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from database import get_db
from models.models import GroceryItem, Category, PriceComparison
from schemas.schemas import GroceryItemOut, CategoryOut, GroceryItemCreate, GroceryItemUpdate
from auth import check_admin

router = APIRouter(prefix="/products", tags=["Products"])

# ── IMPORTANT: Literal/specific routes MUST come before /{item_id} ──────────

@router.get("/categories", response_model=List[CategoryOut])
def get_categories(db: Session = Depends(get_db)):
    return db.query(Category).all()

@router.get("/search/suggestions")
def search_suggestions(q: str = "", db: Session = Depends(get_db)):
    if not q:
        return []
    items = db.query(GroceryItem.name).filter(
        GroceryItem.name.ilike(f"%{q}%"),
        GroceryItem.is_available == True
    ).limit(8).all()
    return [i[0] for i in items]

@router.get("/", response_model=List[GroceryItemOut])
def get_products(
    category_id: Optional[int] = None,
    search: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    sort_by: Optional[str] = "name",
    page: int = 1,
    limit: int = 30,
    db: Session = Depends(get_db)
):
    q = db.query(GroceryItem).filter(GroceryItem.is_available == True)
    if category_id:
        q = q.filter(GroceryItem.category_id == category_id)
    if search:
        q = q.filter(GroceryItem.name.ilike(f"%{search}%"))
    if min_price is not None:
        q = q.filter(GroceryItem.price >= min_price)
    if max_price is not None:
        q = q.filter(GroceryItem.price <= max_price)
    if sort_by == "price_asc":
        q = q.order_by(GroceryItem.price.asc())
    elif sort_by == "price_desc":
        q = q.order_by(GroceryItem.price.desc())
    else:
        q = q.order_by(GroceryItem.name.asc())
    return q.offset((page - 1) * limit).limit(limit).all()

@router.post("/", response_model=GroceryItemOut)
def create_product(payload: GroceryItemCreate, user=Depends(check_admin), db: Session = Depends(get_db)):
    item = GroceryItem(**payload.dict())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

# ── Parameterised route is LAST ───────────────────────────────────────────────
@router.get("/{item_id}")
def get_product(item_id: int, db: Session = Depends(get_db)):
    item = db.query(GroceryItem).filter(GroceryItem.id == item_id).first()
    if not item:
        raise HTTPException(404, "Product not found")
    comparisons = db.query(PriceComparison).filter(
        PriceComparison.item_id == item_id
    ).order_by(PriceComparison.price.asc()).limit(5).all()
    return {
        "id": item.id, "name": item.name, "brand": item.brand,
        "category_id": item.category_id, "description": item.description,
        "price": item.price, "mrp": item.mrp, "unit": item.unit,
        "weight": item.weight, "image_url": item.image_url,
        "is_available": item.is_available, "stock_quantity": item.stock_quantity,
        "avg_shelf_life_days": item.avg_shelf_life_days,
        "nutrition_info": item.nutrition_info, "tags": item.tags,
        "price_comparisons": [
            {"store": c.store_name, "price": c.price,
             "discount": c.discount_percent, "delivery_hours": c.delivery_time_hours}
            for c in comparisons
        ]
    }

@router.put("/{item_id}", response_model=GroceryItemOut)
def update_product(item_id: int, payload: GroceryItemUpdate, user=Depends(check_admin), db: Session = Depends(get_db)):
    item = db.query(GroceryItem).filter(GroceryItem.id == item_id).first()
    if not item:
        raise HTTPException(404, "Product not found")
    update_data = payload.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(item, key, value)
    db.commit()
    db.refresh(item)
    return item

@router.delete("/{item_id}")
def delete_product(item_id: int, user=Depends(check_admin), db: Session = Depends(get_db)):
    item = db.query(GroceryItem).filter(GroceryItem.id == item_id).first()
    if not item:
        raise HTTPException(404, "Product not found")
    db.delete(item)
    db.commit()
    return {"message": "Product deleted successfully"}

