from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timedelta, date, timezone
from database import get_db
from models.models import (
    PurchaseHistory, GroceryItem, Inventory, Recommendation,
    Notification, WasteLog, Budget, Expense, Order
)
from auth import get_current_user

router = APIRouter(prefix="/ai", tags=["AI Engine"])


def _to_naive(dt: datetime) -> datetime:
    """Strip timezone info so we can safely compare DB datetimes (which
    PostgreSQL/SQLAlchemy return as naive) with computed datetimes."""
    if dt is None:
        return None
    return dt.replace(tzinfo=None)


def _now() -> datetime:
    """Timezone-naive UTC now — matches what the DB returns."""
    return datetime.utcnow()


@router.get("/recommendations")
def get_recommendations(user=Depends(get_current_user), db: Session = Depends(get_db)):
    recs = []
    now = _now()
    history = db.query(PurchaseHistory).filter(PurchaseHistory.user_id == user.id).all()

    for ph in history:
        try:
            if not ph.avg_days_between_purchases:
                continue
            last = _to_naive(ph.last_purchase_date)
            days_since = (now - last).days if last else 999
            threshold = ph.avg_days_between_purchases
            confidence = min(0.99, max(0.4, 1 - abs(days_since - threshold) / max(threshold, 1)))

            if days_since >= threshold * 0.85:
                item = db.query(GroceryItem).filter(GroceryItem.id == ph.item_id).first()
                if item:
                    recs.append({
                        "item_id": ph.item_id,
                        "item_name": ph.item_name,
                        "image_url": item.image_url,
                        "price": item.price,
                        "unit": item.unit,
                        "reason": f"You buy this every {int(threshold)} days. {int(days_since)} days since last purchase.",
                        "reason_code": "frequency",
                        "confidence_score": round(confidence, 2),
                        "suggested_quantity": ph.quantity or 1,
                        "priority": 9 if days_since >= threshold else 6,
                    })
        except Exception:
            continue

    # Expiring soon suggestions
    try:
        expiring = db.query(Inventory).filter(
            Inventory.user_id == user.id,
            Inventory.expiry_date != None,
        ).all()
        for inv in expiring:
            try:
                days_left = (inv.expiry_date - date.today()).days if inv.expiry_date else 999
                if 0 < days_left <= 5:
                    item = db.query(GroceryItem).filter(GroceryItem.id == inv.item_id).first()
                    item_name = item.name if item else (inv.item.name if inv.item else "Item")
                    if item:
                        recs.append({
                            "item_id": inv.item_id,
                            "item_name": item_name,
                            "image_url": item.image_url,
                            "price": item.price,
                            "unit": item.unit,
                            "reason": f"⚡ {item_name} expires in {days_left} day(s). Consider restocking.",
                            "reason_code": "expiry_soon",
                            "confidence_score": 0.95,
                            "suggested_quantity": 1,
                            "priority": 10,
                        })
            except Exception:
                continue
    except Exception:
        pass

    recs.sort(key=lambda x: (-x["priority"], -x["confidence_score"]))
    return recs[:20]


@router.get("/predictions")
def get_predictions(user=Depends(get_current_user), db: Session = Depends(get_db)):
    history = db.query(PurchaseHistory).filter(PurchaseHistory.user_id == user.id).all()
    predictions = []
    now = _now()

    for ph in history:
        try:
            avg = ph.avg_days_between_purchases or 7
            last = _to_naive(ph.last_purchase_date)
            next_date = (last + timedelta(days=avg)) if last else now
            days_until = (next_date - now).days
            predictions.append({
                "item_id": ph.item_id,
                "item_name": ph.item_name,
                "avg_days_between": round(avg, 1),
                "last_purchased": last.isoformat() if last else None,
                "next_predicted": next_date.isoformat(),
                "days_until_needed": max(0, days_until),
                "purchase_count": ph.purchase_count,
                "urgency": "critical" if days_until <= 0 else ("soon" if days_until <= 3 else "upcoming"),
            })
        except Exception:
            continue

    predictions.sort(key=lambda x: x["days_until_needed"])
    return predictions[:15]


@router.get("/depletion-status")
def depletion_status(user=Depends(get_current_user), db: Session = Depends(get_db)):
    inventory = db.query(Inventory).filter(Inventory.user_id == user.id).all()
    result = []
    today = date.today()

    for inv in inventory:
        try:
            days = (inv.expiry_date - today).days if inv.expiry_date else None
            label = "Unknown"
            pct = 0
            if days is not None:
                total_life = (inv.item.avg_shelf_life_days if inv.item else None) or 7
                consumed = max(0, total_life - days)
                pct = min(100, round((consumed / max(total_life, 1)) * 100))
                if days <= 0:
                    label = "Expired"
                elif days == 1:
                    label = "1 day left"
                else:
                    label = f"{days} days left"
            result.append({
                "item_id": inv.item_id,
                "item_name": inv.item.name if inv.item else "Unknown",
                "days_remaining": days,
                "depletion_percent": pct,
                "label": label,
                "status": "critical" if (days or 999) <= 1 else ("warning" if (days or 999) <= 4 else "good"),
            })
        except Exception:
            continue

    result.sort(key=lambda x: x["days_remaining"] if x["days_remaining"] is not None else 9999)
    return result


@router.get("/behavioral-insights")
def behavioral_insights(user=Depends(get_current_user), db: Session = Depends(get_db)):
    history = db.query(PurchaseHistory).filter(PurchaseHistory.user_id == user.id).all()
    now = _now()
    insights = []

    for ph in history:
        try:
            avg = ph.avg_days_between_purchases or 7
            last = _to_naive(ph.last_purchase_date)
            if last:
                gap = (now - last).days
                if gap > avg * 2.5 and ph.purchase_count >= 3:
                    insights.append({
                        "type": "behavioral_shift",
                        "item": ph.item_name,
                        "message": f"You used to buy {ph.item_name} regularly, but haven't in {gap} days. Dietary change?",
                        "severity": "info"
                    })
                if ph.purchase_count >= 10:
                    insights.append({
                        "type": "loyal_item",
                        "item": ph.item_name,
                        "message": f"You're a loyal buyer of {ph.item_name}! Consider bulk buying to save.",
                        "severity": "tip"
                    })
        except Exception:
            continue

    try:
        budget = db.query(Budget).filter(
            Budget.user_id == user.id,
            Budget.month == datetime.utcnow().month,
            Budget.year == datetime.utcnow().year
        ).first()
        if budget and budget.spent_amount > budget.total_budget:
            insights.append({
                "type": "budget_exceeded",
                "item": None,
                "message": f"⚠️ You've exceeded your monthly budget by ₹{round(budget.spent_amount - budget.total_budget, 2)}. Consider substitutes.",
                "severity": "warning"
            })
    except Exception:
        pass

    return insights[:10]


@router.get("/smart-substitutes/{item_id}")
def smart_substitutes(item_id: int, db: Session = Depends(get_db)):
    item = db.query(GroceryItem).filter(GroceryItem.id == item_id).first()
    if not item:
        return []
    same_cat = db.query(GroceryItem).filter(
        GroceryItem.category_id == item.category_id,
        GroceryItem.id != item.id,
        GroceryItem.price < item.price,
        GroceryItem.is_available == True
    ).order_by(GroceryItem.price.asc()).limit(4).all()
    return [
        {"id": s.id, "name": s.name, "price": s.price, "brand": s.brand,
         "savings": round(item.price - s.price, 2), "unit": s.unit}
        for s in same_cat
    ]


@router.get("/dashboard-summary")
def dashboard_summary(user=Depends(get_current_user), db: Session = Depends(get_db)):
    now = datetime.utcnow()
    today = date.today()

    # Inventory stats
    try:
        inv_all  = db.query(Inventory).filter(Inventory.user_id == user.id).all()
        expiring = [i for i in inv_all if i.expiry_date and 0 <= (i.expiry_date - today).days <= 3]
        expired  = [i for i in inv_all if i.expiry_date and (i.expiry_date - today).days < 0]
    except Exception:
        inv_all = expiring = expired = []

    # Budget
    try:
        budget = db.query(Budget).filter(
            Budget.user_id == user.id,
            Budget.month == now.month,
            Budget.year == now.year
        ).first()
    except Exception:
        budget = None

    # Waste
    try:
        waste       = db.query(WasteLog).filter(WasteLog.user_id == user.id).all()
        waste_value = sum(w.estimated_value or 0 for w in waste)
    except Exception:
        waste = []
        waste_value = 0

    # Orders
    try:
        orders      = db.query(Order).filter(Order.user_id == user.id).all()
        delivered   = len([o for o in orders if o.status == "delivered"])
        in_progress = len([o for o in orders if o.status in ("confirmed", "processing", "shipped")])
        pending     = len([o for o in orders if o.status == "pending"])
        total_spent_orders = round(sum(o.final_amount for o in orders if o.status == "delivered"), 2)
    except Exception:
        orders = []
        delivered = in_progress = pending = 0
        total_spent_orders = 0

    # AI recs pending
    try:
        history_count = db.query(PurchaseHistory).filter(PurchaseHistory.user_id == user.id).count()
    except Exception:
        history_count = 0

    return {
        "inventory_total":          len(inv_all),
        "expiring_soon":            len(expiring),
        "expired_count":            len(expired),
        "budget_total":             budget.total_budget     if budget else 5000,
        "budget_spent":             budget.spent_amount     if budget else 0,
        "budget_remaining":         budget.remaining_amount if budget else 5000,
        "anomaly_detected":         budget.is_anomaly_detected if budget else False,
        "waste_value_total":        round(waste_value, 2),
        "waste_items_total":        len(waste),
        "total_orders":             len(orders),
        "delivered_orders":         delivered,
        "in_progress_orders":       in_progress,
        "pending_orders":           pending,
        "total_spent_orders":       total_spent_orders,
        "ai_recommendations_pending": min(history_count, 8),
    }
