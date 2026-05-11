from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from typing import List
from datetime import datetime, timedelta, date, timezone
import random, string
from database import get_db
from models.models import Order, OrderItem, GroceryItem, Inventory, PurchaseHistory, Expense, Budget, Notification
from schemas.schemas import CheckoutRequest, OrderOut
from auth import get_current_user, check_admin

router = APIRouter(prefix="/orders", tags=["Orders"])

def gen_order_number():
    return "SG" + "".join(random.choices(string.digits, k=8))

@router.post("/checkout", response_model=dict)
def checkout(payload: CheckoutRequest, user=Depends(get_current_user), db: Session = Depends(get_db)):
    total = 0.0
    order_items_data = []
    for ci in payload.items:
        item = db.query(GroceryItem).filter(GroceryItem.id == ci.item_id).first()
        if not item:
            raise HTTPException(404, f"Item {ci.item_id} not found")
        line_total = item.price * ci.quantity
        total += line_total
        order_items_data.append((item, ci.quantity, ci.unit, line_total))

    tax = round(total * 0.05, 2)
    delivery = 0.0 if total >= 500 else 40.0
    final = round(total + tax + delivery, 2)
    eta = datetime.now(timezone.utc) + timedelta(hours=random.uniform(18, 36))

    order = Order(
        user_id=user.id,
        order_number=gen_order_number(),
        status="confirmed",
        total_amount=round(total, 2),
        tax_amount=tax,
        delivery_charge=delivery,
        final_amount=final,
        payment_method=payload.payment_method,
        payment_status="paid",
        delivery_address=payload.delivery_address,
        estimated_delivery=eta,
        notes=payload.notes
    )
    db.add(order)
    db.flush()

    today = date.today()
    for item, qty, unit, line_total in order_items_data:
        oi = OrderItem(
            order_id=order.id, item_id=item.id,
            item_name=item.name, quantity=qty,
            unit=unit or item.unit, unit_price=item.price, total_price=line_total
        )
        db.add(oi)
        # Auto-add to inventory
        expiry = today + timedelta(days=item.avg_shelf_life_days or 7)
        inv = Inventory(
            user_id=user.id, item_id=item.id,
            quantity=qty, unit=unit or item.unit,
            purchase_date=today, expiry_date=expiry,
            auto_synced=True, location="pantry"
        )
        db.add(inv)
        # Purchase history
        existing = db.query(PurchaseHistory).filter(
            PurchaseHistory.user_id == user.id,
            PurchaseHistory.item_id == item.id
        ).first()
        if existing:
            if existing.last_purchase_date:
                days_diff = (datetime.now(timezone.utc) - existing.last_purchase_date).days
                existing.avg_days_between_purchases = (
                    (existing.avg_days_between_purchases or days_diff) * 0.7 + days_diff * 0.3
                )
            existing.purchase_count += 1
            existing.last_purchase_date = datetime.now(timezone.utc)
            existing.next_predicted_date = datetime.now(timezone.utc) + timedelta(
                days=existing.avg_days_between_purchases or 7
            )
        else:
            ph = PurchaseHistory(
                user_id=user.id, item_id=item.id, item_name=item.name,
                quantity=qty, unit_price=item.price,
                purchase_date=datetime.now(timezone.utc),
                last_purchase_date=datetime.now(timezone.utc),
                purchase_count=1, avg_days_between_purchases=7,
                next_predicted_date=datetime.now(timezone.utc) + timedelta(days=7)
            )
            db.add(ph)

    # Budget tracking
    now = datetime.now(timezone.utc)
    budget = db.query(Budget).filter(
        Budget.user_id == user.id,
        Budget.month == now.month, Budget.year == now.year
    ).first()
    if budget:
        budget.spent_amount += final
        budget.remaining_amount = budget.total_budget - budget.spent_amount
        if budget.spent_amount > budget.total_budget * 0.9:
            db.add(Notification(
                user_id=user.id,
                title="💸 Budget Alert",
                message=f"You've used {round((budget.spent_amount/budget.total_budget)*100)}% of your monthly grocery budget!",
                type="budget", priority="high"
            ))
    expense = Expense(
        user_id=user.id, order_id=order.id, amount=final,
        category="grocery", description=f"Order #{order.order_number}",
        payment_method=payload.payment_method
    )
    db.add(expense)

    # Order confirmation notification
    db.add(Notification(
        user_id=user.id,
        title="✅ Order Confirmed!",
        message=f"Order #{order.order_number} confirmed. Estimated delivery: {eta.strftime('%b %d, %I:%M %p')}",
        type="order", priority="normal"
    ))

    db.commit()
    return {
        "order_id": order.id, "order_number": order.order_number,
        "total": total, "tax": tax, "delivery": delivery, "final": final,
        "estimated_delivery": eta.isoformat(), "status": "confirmed"
    }

# NOTE: /dashboard MUST come before /{order_id} to prevent FastAPI routing conflict
@router.get("/dashboard")
def orders_dashboard(user=Depends(get_current_user), db: Session = Depends(get_db)):
    """Order stats summary for dashboard widgets."""
    orders = db.query(Order).filter(Order.user_id == user.id).all()
    total       = len(orders)
    delivered   = len([o for o in orders if o.status == "delivered"])
    in_progress = len([o for o in orders if o.status in ("confirmed", "processing", "shipped")])
    pending     = len([o for o in orders if o.status == "pending"])
    cancelled   = len([o for o in orders if o.status == "cancelled"])
    total_spent = round(sum(o.final_amount for o in orders if o.status == "delivered"), 2)
    recent      = sorted(orders, key=lambda o: o.created_at, reverse=True)[:5]
    return {
        "total_orders": total,
        "delivered": delivered,
        "in_progress": in_progress,
        "pending": pending,
        "cancelled": cancelled,
        "total_spent": total_spent,
        "recent_orders": [
            {"id": o.id, "order_number": o.order_number, "status": o.status,
             "final_amount": o.final_amount, "created_at": o.created_at.isoformat()}
            for o in recent
        ],
    }

@router.get("/admin/all", response_model=List[dict])
def get_all_orders_admin(user=Depends(check_admin), db: Session = Depends(get_db)):
    orders = db.query(Order).options(joinedload(Order.items)).order_by(Order.created_at.desc()).all()
    result = []
    for o in orders:
        result.append({
            "id": o.id, "order_number": o.order_number, "status": o.status,
            "total_amount": o.total_amount, "final_amount": o.final_amount,
            "payment_status": o.payment_status,
            "user_id": o.user_id,
            "created_at": o.created_at.isoformat(),
            "items_count": len(o.items),
        })
    return result

@router.get("/", response_model=List[dict])
def get_orders(user=Depends(get_current_user), db: Session = Depends(get_db)):
    orders = db.query(Order).options(joinedload(Order.items)).filter(
        Order.user_id == user.id
    ).order_by(Order.created_at.desc()).all()
    result = []
    for o in orders:
        result.append({
            "id": o.id, "order_number": o.order_number, "status": o.status,
            "total_amount": o.total_amount, "final_amount": o.final_amount,
            "tax_amount": o.tax_amount, "delivery_charge": o.delivery_charge,
            "payment_method": o.payment_method, "payment_status": o.payment_status,
            "delivery_address": o.delivery_address,
            "estimated_delivery": o.estimated_delivery.isoformat() if o.estimated_delivery else None,
            "delivered_at": o.delivered_at.isoformat() if o.delivered_at else None,
            "created_at": o.created_at.isoformat(),
            "items_count": len(o.items),
            "items": [{"name": i.item_name, "qty": i.quantity, "price": i.total_price} for i in o.items]
        })
    return result

@router.get("/{order_id}")
def get_order_detail(order_id: int, user=Depends(get_current_user), db: Session = Depends(get_db)):
    order = db.query(Order).options(joinedload(Order.items)).filter(
        Order.id == order_id, Order.user_id == user.id
    ).first()
    if not order: raise HTTPException(404, "Order not found")
    return {
        "id": order.id, "order_number": order.order_number, "status": order.status,
        "total_amount": order.total_amount, "tax_amount": order.tax_amount,
        "delivery_charge": order.delivery_charge, "final_amount": order.final_amount,
        "payment_method": order.payment_method, "payment_status": order.payment_status,
        "delivery_address": order.delivery_address,
        "estimated_delivery": order.estimated_delivery.isoformat() if order.estimated_delivery else None,
        "delivered_at": order.delivered_at.isoformat() if order.delivered_at else None,
        "notes": order.notes, "created_at": order.created_at.isoformat(),
        "items": [{
            "item_name": i.item_name, "quantity": i.quantity, "unit": i.unit,
            "unit_price": i.unit_price, "total_price": i.total_price
        } for i in order.items]
    }

@router.put("/{order_id}/status")
def update_order_status(
    order_id: int, status: str,
    user=Depends(get_current_user), db: Session = Depends(get_db)
):
    valid_statuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"]
    if status not in valid_statuses:
        raise HTTPException(400, f"Invalid status. Must be one of: {valid_statuses}")
    order = db.query(Order).filter(Order.id == order_id, Order.user_id == user.id).first()
    if not order: raise HTTPException(404, "Order not found")
    order.status = status
    if status == "delivered":
        order.delivered_at = datetime.now(timezone.utc)
        order.payment_status = "paid"
        db.add(Notification(
            user_id=user.id,
            title="📦 Order Delivered!",
            message=f"Order #{order.order_number} has been delivered. Enjoy your groceries!",
            type="order", priority="normal"
        ))
    db.commit()
    return {"message": "Status updated", "order_id": order_id, "new_status": status}
