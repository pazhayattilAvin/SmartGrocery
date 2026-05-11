from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from datetime import date, timedelta
from database import get_db
from models.models import WasteLog, Inventory
from schemas.schemas import WasteLogCreate, WasteLogOut
from auth import get_current_user
from collections import defaultdict

router = APIRouter(prefix="/waste", tags=["Waste Analytics"])

@router.get("/", response_model=List[WasteLogOut])
def get_waste_logs(user=Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(WasteLog).filter(WasteLog.user_id == user.id).order_by(WasteLog.waste_date.desc()).all()

@router.post("/", response_model=dict)
def log_waste(payload: WasteLogCreate, user=Depends(get_current_user), db: Session = Depends(get_db)):
    log = WasteLog(
        user_id=user.id,
        item_name=payload.item_name,
        quantity_wasted=payload.quantity_wasted,
        unit=payload.unit, estimated_value=payload.estimated_value,
        reason=payload.reason, waste_date=payload.waste_date or date.today(),
        category=payload.category,
        prevention_suggestions=_get_prevention_tips(payload.reason)
    )
    db.add(log); db.commit(); db.refresh(log)
    return {"id": log.id, "message": "Waste logged", "suggestions": log.prevention_suggestions}

def _get_prevention_tips(reason: str) -> list:
    tips = {
        "expired": ["Set expiry alerts", "Buy smaller quantities", "Use FIFO storage"],
        "over_purchased": ["Use AI quantity suggestions", "Track inventory before shopping"],
        "spoiled": ["Store properly", "Check temperature", "Use within 2 days of opening"],
        "forgotten": ["Check inventory weekly", "Enable expiry notifications"],
    }
    return tips.get(reason, ["Plan meals weekly", "Buy only what you need"])

@router.get("/analytics")
def waste_analytics(user=Depends(get_current_user), db: Session = Depends(get_db)):
    logs = db.query(WasteLog).filter(WasteLog.user_id == user.id).all()
    total_value = sum(w.estimated_value or 0 for w in logs)
    by_reason = defaultdict(float)
    by_category = defaultdict(float)
    weekly = defaultdict(float)
    monthly = defaultdict(lambda: {"count": 0, "value": 0})
    for w in logs:
        by_reason[w.reason or "unknown"] += w.estimated_value or 0
        by_category[w.category or "uncategorized"] += w.estimated_value or 0
        if w.waste_date:
            week_key = w.waste_date.strftime("%Y-W%W")
            weekly[week_key] += w.estimated_value or 0
            month_key = w.waste_date.strftime("%Y-%m")
            monthly[month_key]["count"] += 1
            monthly[month_key]["value"] += w.estimated_value or 0
    # Trend: last 6 months
    monthly_trend = [
        {"month": k, "count": v["count"], "value": round(v["value"], 2)}
        for k, v in sorted(monthly.items())[-6:]
    ]
    return {
        "total_waste_value": round(total_value, 2),
        "total_waste_items": len(logs),
        "avg_weekly_waste": round(sum(weekly.values()) / max(len(weekly), 1), 2),
        "by_reason": dict(by_reason),
        "by_category": dict(by_category),
        "monthly_trend": monthly_trend,
        "top_wasted_item": max(logs, key=lambda x: x.estimated_value or 0).item_name if logs else None,
    }

@router.get("/expiring-alerts")
def expiring_alerts(user=Depends(get_current_user), db: Session = Depends(get_db)):
    today = date.today()
    items = db.query(Inventory).filter(Inventory.user_id == user.id).all()
    alerts = []
    for inv in items:
        if inv.expiry_date:
            days = (inv.expiry_date - today).days
            if days <= 5:
                alerts.append({
                    "item_name": inv.item.name if inv.item else "Item",
                    "expiry_date": str(inv.expiry_date),
                    "days_left": days,
                    "quantity": inv.quantity,
                    "unit": inv.unit,
                    "severity": "critical" if days <= 1 else ("high" if days <= 3 else "medium"),
                    "tip": "Use in a recipe today!" if days <= 1 else "Plan to use within 2–3 days"
                })
    return sorted(alerts, key=lambda x: x["days_left"])

@router.get("/optimization-tips")
def optimization_tips(user=Depends(get_current_user), db: Session = Depends(get_db)):
    logs = db.query(WasteLog).filter(WasteLog.user_id == user.id).all()
    tips = []
    if len(logs) > 5:
        tips.append({"tip": "Enable weekly meal planning to reduce random purchases", "impact": "high"})
    expired = [l for l in logs if l.reason == "expired"]
    if expired:
        tips.append({"tip": f"You've lost ₹{round(sum(w.estimated_value or 0 for w in expired))} to expired items. Set 3-day expiry alerts.", "impact": "critical"})
    over = [l for l in logs if l.reason == "over_purchased"]
    if over:
        tips.append({"tip": "Use AI Quantity Intelligence to avoid over-buying", "impact": "high"})
    tips.append({"tip": "Store bread in a cool, dry place to extend shelf life by 3–4 days", "impact": "medium"})
    tips.append({"tip": "First-In-First-Out (FIFO) principle: use older items before newer ones", "impact": "medium"})
    return tips
