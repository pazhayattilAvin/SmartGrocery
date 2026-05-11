from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models.models import Recipe, Inventory
from auth import get_current_user

router = APIRouter(prefix="/recipes", tags=["Recipes"])

@router.get("/", response_model=List[dict])
def get_recipes(db: Session = Depends(get_db)):
    recipes = db.query(Recipe).all()
    return [
        {
            "id": r.id, "name": r.name, "description": r.description,
            "cuisine": r.cuisine, "difficulty": r.difficulty,
            "prep_time_minutes": r.prep_time_minutes,
            "cook_time_minutes": r.cook_time_minutes,
            "servings": r.servings, "ingredients": r.ingredients,
            "steps": r.steps, "tags": r.tags, "image_url": r.image_url
        }
        for r in recipes
    ]

@router.get("/from-inventory")
def recipes_from_inventory(user=Depends(get_current_user), db: Session = Depends(get_db)):
    """Generate recipe suggestions based on current inventory, prioritizing expiring items."""
    from datetime import date
    inventory = db.query(Inventory).filter(Inventory.user_id == user.id).all()
    inv_names = []
    expiring_names = []
    today = date.today()
    for inv in inventory:
        if inv.item:
            name_lower = inv.item.name.lower()
            inv_names.append(name_lower)
            if inv.expiry_date and (inv.expiry_date - today).days <= 4:
                expiring_names.append(name_lower)

    all_recipes = db.query(Recipe).all()
    scored = []
    for r in all_recipes:
        ing_names = [i["name"].lower() for i in (r.ingredients or [])]
        matches = sum(1 for i in ing_names if any(inv in i or i in inv for inv in inv_names))
        expiry_bonus = sum(2 for i in ing_names if any(exp in i or i in exp for exp in expiring_names))
        score = matches + expiry_bonus
        if score > 0:
            scored.append({
                "id": r.id, "name": r.name, "description": r.description,
                "cuisine": r.cuisine, "difficulty": r.difficulty,
                "prep_time_minutes": r.prep_time_minutes,
                "cook_time_minutes": r.cook_time_minutes,
                "servings": r.servings, "ingredients": r.ingredients,
                "steps": r.steps, "tags": r.tags,
                "match_score": score,
                "uses_expiring": expiry_bonus > 0,
                "available_ingredients": matches,
            })
    scored.sort(key=lambda x: (-x["uses_expiring"], -x["match_score"]))
    return scored[:8]

@router.get("/{recipe_id}")
def get_recipe(recipe_id: int, db: Session = Depends(get_db)):
    r = db.query(Recipe).filter(Recipe.id == recipe_id).first()
    if not r:
        from fastapi import HTTPException
        raise HTTPException(404, "Recipe not found")
    return {
        "id": r.id, "name": r.name, "description": r.description,
        "cuisine": r.cuisine, "difficulty": r.difficulty,
        "prep_time_minutes": r.prep_time_minutes,
        "cook_time_minutes": r.cook_time_minutes,
        "servings": r.servings, "ingredients": r.ingredients,
        "steps": r.steps, "nutrition": r.nutrition,
        "tags": r.tags, "image_url": r.image_url
    }
