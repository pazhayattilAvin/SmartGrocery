from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
from database import get_db
from models.models import Budget, Expense, Notification
from schemas.schemas import BudgetCreate, BudgetOut
from auth import get_current_user

router = APIRouter(prefix="/budget", tags=["Budget"])

@router.get("/", response_model=List[BudgetOut])
def get_budgets(user=Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Budget).filter(Budget.user_id == user.id).order_by(Budget.year.desc(), Budget.month.desc()).all()

@router.post("/", response_model=BudgetOut)
def create_budget(payload: BudgetCreate, user=Depends(get_current_user), db: Session = Depends(get_db)):
    existing = db.query(Budget).filter(
        Budget.user_id == user.id,
        Budget.month == payload.month,
        Budget.year == payload.year
    ).first()
    if existing:
        raise HTTPException(400, "Budget for this month already exists")
    b = Budget(
        user_id=user.id,
        month=payload.month, year=payload.year,
        total_budget=payload.total_budget,
        spent_amount=0,
        remaining_amount=payload.total_budget,
        category_budgets=payload.category_budgets or {}
    )
    db.add(b); db.commit(); db.refresh(b)
    return b

@router.get("/current")
def current_budget(user=Depends(get_current_user), db: Session = Depends(get_db)):
    now = datetime.utcnow()
    b = db.query(Budget).filter(
        Budget.user_id == user.id,
        Budget.month == now.month, Budget.year == now.year
    ).first()
    if not b:
        return {"message": "No budget set", "budget": None}
    expenses = db.query(Expense).filter(
        Expense.user_id == user.id, Expense.budget_id == b.id
    ).all()
    by_cat = {}
    for e in expenses:
        by_cat[e.category or "other"] = by_cat.get(e.category or "other", 0) + e.amount
    return {
        "budget": {
            "id": b.id, "month": b.month, "year": b.year,
            "total_budget": b.total_budget,
            "spent_amount": b.spent_amount,
            "remaining_amount": b.remaining_amount,
            "percent_used": round((b.spent_amount / max(b.total_budget, 1)) * 100, 1),
            "is_anomaly_detected": b.is_anomaly_detected,
            "anomaly_description": b.anomaly_description,
            "category_spent": by_cat
        }
    }

@router.get("/analytics")
def budget_analytics(user=Depends(get_current_user), db: Session = Depends(get_db)):
    budgets = db.query(Budget).filter(Budget.user_id == user.id).order_by(Budget.year, Budget.month).all()
    return [
        {
            "month": f"{b.year}-{str(b.month).zfill(2)}",
            "budget": b.total_budget,
            "spent": b.spent_amount,
            "remaining": b.remaining_amount or (b.total_budget - b.spent_amount),
            "overflow": max(0, b.spent_amount - b.total_budget)
        }
        for b in budgets
    ]

@router.get("/expenses")
def get_expenses(user=Depends(get_current_user), db: Session = Depends(get_db)):
    expenses = db.query(Expense).filter(Expense.user_id == user.id).order_by(Expense.expense_date.desc()).limit(50).all()
    return [
        {
            "id": e.id, "category": e.category, "amount": e.amount,
            "description": e.description, "date": e.expense_date.isoformat(),
            "payment_method": e.payment_method
        }
        for e in expenses
    ]

@router.post("/detect-anomaly")
def detect_anomaly(user=Depends(get_current_user), db: Session = Depends(get_db)):
    now = datetime.utcnow()
    b = db.query(Budget).filter(
        Budget.user_id == user.id,
        Budget.month == now.month, Budget.year == now.year
    ).first()
    if not b:
        return {"anomaly": False, "message": "No budget found"}
    pct = (b.spent_amount / max(b.total_budget, 1)) * 100
    days_in_month = 30
    days_passed = now.day
    expected_pct = (days_passed / days_in_month) * 100
    anomaly = pct > expected_pct * 1.4
    if anomaly:
        b.is_anomaly_detected = True
        b.anomaly_description = f"Spending {round(pct, 1)}% of budget used in {days_passed} days (expected ~{round(expected_pct, 1)}%). Possible overspending."
        db.add(Notification(
            user_id=user.id, title="🚨 Spending Anomaly Detected",
            message=b.anomaly_description, type="budget", priority="critical"
        ))
        db.commit()
    return {"anomaly": anomaly, "percent_used": round(pct, 1), "expected_percent": round(expected_pct, 1)}
