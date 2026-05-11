from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text, ForeignKey, JSON, Enum, Date
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base
import enum

class UserRole(str, enum.Enum):
    admin = "admin"
    member = "member"
    viewer = "viewer"

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    username = Column(String(100), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    role = Column(String(50), default="member")
    is_admin = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    profile = relationship("UserProfile", back_populates="user", uselist=False)
    orders = relationship("Order", back_populates="user")
    inventory = relationship("Inventory", back_populates="user")
    notifications = relationship("Notification", back_populates="user")
    budgets = relationship("Budget", back_populates="user")
    family_memberships = relationship("UserGroupMapping", back_populates="user")

class UserProfile(Base):
    __tablename__ = "user_profiles"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True)
    full_name = Column(String(255))
    phone = Column(String(20))
    address = Column(Text)
    city = Column(String(100))
    state = Column(String(100))
    pincode = Column(String(10))
    avatar_url = Column(String(500))
    monthly_budget = Column(Float, default=5000.0)
    dietary_preference = Column(String(100), default="none")
    household_size = Column(Integer, default=1)
    shopping_frequency = Column(String(50), default="weekly")
    ai_sensitivity = Column(Float, default=0.7)
    preferences = Column(JSON, default={})
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    user = relationship("User", back_populates="profile")

class Category(Base):
    __tablename__ = "categories"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False, index=True)
    slug = Column(String(100), unique=True, nullable=False)
    icon = Column(String(50))
    color = Column(String(20))
    description = Column(Text)
    items = relationship("GroceryItem", back_populates="category")

class GroceryItem(Base):
    __tablename__ = "grocery_items"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False, index=True)
    brand = Column(String(100))
    category_id = Column(Integer, ForeignKey("categories.id"))
    description = Column(Text)
    price = Column(Float, nullable=False)
    mrp = Column(Float)
    unit = Column(String(50), default="piece")
    weight = Column(String(50))
    image_url = Column(String(500))
    barcode = Column(String(100), unique=True)
    is_available = Column(Boolean, default=True)
    stock_quantity = Column(Integer, default=100)
    avg_shelf_life_days = Column(Integer, default=7)
    nutrition_info = Column(JSON, default={})
    tags = Column(JSON, default=[])
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    category = relationship("Category", back_populates="items")
    inventory_entries = relationship("Inventory", back_populates="item")
    price_comparisons = relationship("PriceComparison", back_populates="item")

class Inventory(Base):
    __tablename__ = "inventory"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True)
    item_id = Column(Integer, ForeignKey("grocery_items.id"))
    quantity = Column(Float, nullable=False, default=1)
    unit = Column(String(50))
    purchase_date = Column(Date)
    expiry_date = Column(Date)
    estimated_depletion_date = Column(Date)
    days_remaining = Column(Integer)
    status = Column(String(50), default="fresh")  # fresh, expiring_soon, expired, depleted
    location = Column(String(100), default="pantry")
    notes = Column(Text)
    auto_synced = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    user = relationship("User", back_populates="inventory")
    item = relationship("GroceryItem", back_populates="inventory_entries")
    expiry_tracking = relationship("ExpiryTracking", back_populates="inventory_item", uselist=False)

class ExpiryTracking(Base):
    __tablename__ = "expiry_tracking"
    id = Column(Integer, primary_key=True, index=True)
    inventory_id = Column(Integer, ForeignKey("inventory.id", ondelete="CASCADE"), unique=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True)
    item_name = Column(String(255))
    expiry_date = Column(Date, nullable=False)
    alert_sent_3day = Column(Boolean, default=False)
    alert_sent_1day = Column(Boolean, default=False)
    alert_sent_expired = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    inventory_item = relationship("Inventory", back_populates="expiry_tracking")

class Order(Base):
    __tablename__ = "orders"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True)
    order_number = Column(String(50), unique=True, nullable=False, index=True)
    status = Column(String(50), default="pending")  # pending, confirmed, processing, shipped, delivered, cancelled
    total_amount = Column(Float, nullable=False)
    discount_amount = Column(Float, default=0)
    tax_amount = Column(Float, default=0)
    delivery_charge = Column(Float, default=0)
    final_amount = Column(Float, nullable=False)
    payment_method = Column(String(50), default="card")
    payment_status = Column(String(50), default="pending")
    delivery_address = Column(Text)
    estimated_delivery = Column(DateTime(timezone=True))
    delivered_at = Column(DateTime(timezone=True))
    notes = Column(Text)
    invoice_url = Column(String(500))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    user = relationship("User", back_populates="orders")
    items = relationship("OrderItem", back_populates="order")

class OrderItem(Base):
    __tablename__ = "order_items"
    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id", ondelete="CASCADE"), index=True)
    item_id = Column(Integer, ForeignKey("grocery_items.id"))
    item_name = Column(String(255))
    quantity = Column(Float, nullable=False)
    unit = Column(String(50))
    unit_price = Column(Float, nullable=False)
    total_price = Column(Float, nullable=False)
    order = relationship("Order", back_populates="items")
    grocery_item = relationship("GroceryItem")

class PurchaseHistory(Base):
    __tablename__ = "purchase_history"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True)
    item_id = Column(Integer, ForeignKey("grocery_items.id"))
    item_name = Column(String(255))
    quantity = Column(Float)
    unit_price = Column(Float)
    purchase_date = Column(DateTime(timezone=True), server_default=func.now())
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=True)
    avg_days_between_purchases = Column(Float)
    purchase_count = Column(Integer, default=1)
    last_purchase_date = Column(DateTime(timezone=True))
    next_predicted_date = Column(DateTime(timezone=True))
    pattern_data = Column(JSON, default={})

class Recommendation(Base):
    __tablename__ = "recommendations"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True)
    item_id = Column(Integer, ForeignKey("grocery_items.id"))
    item_name = Column(String(255))
    reason = Column(String(255))
    reason_code = Column(String(50))  # frequency, expiry_soon, seasonal, budget_save
    confidence_score = Column(Float, default=0.8)
    suggested_quantity = Column(Float, default=1)
    suggested_unit = Column(String(50))
    is_dismissed = Column(Boolean, default=False)
    is_purchased = Column(Boolean, default=False)
    priority = Column(Integer, default=5)
    expires_at = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    item = relationship("GroceryItem")

class Notification(Base):
    __tablename__ = "notifications"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(50))  # expiry, budget, restock, ai_suggestion, order
    priority = Column(String(20), default="normal")  # low, normal, high, critical
    is_read = Column(Boolean, default=False)
    action_url = Column(String(500))
    extra_data = Column(JSON, default={})
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    user = relationship("User", back_populates="notifications")

class Budget(Base):
    __tablename__ = "budgets"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True)
    month = Column(Integer, nullable=False)
    year = Column(Integer, nullable=False)
    total_budget = Column(Float, nullable=False)
    spent_amount = Column(Float, default=0)
    remaining_amount = Column(Float)
    category_budgets = Column(JSON, default={})
    is_anomaly_detected = Column(Boolean, default=False)
    anomaly_description = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    user = relationship("User", back_populates="budgets")
    expenses = relationship("Expense", back_populates="budget")

class Expense(Base):
    __tablename__ = "expenses"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True)
    budget_id = Column(Integer, ForeignKey("budgets.id"), nullable=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=True)
    category = Column(String(100))
    amount = Column(Float, nullable=False)
    description = Column(String(255))
    expense_date = Column(DateTime(timezone=True), server_default=func.now())
    payment_method = Column(String(50))
    budget = relationship("Budget", back_populates="expenses")

class WasteLog(Base):
    __tablename__ = "waste_logs"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True)
    inventory_id = Column(Integer, ForeignKey("inventory.id"), nullable=True)
    item_id = Column(Integer, ForeignKey("grocery_items.id"), nullable=True)
    item_name = Column(String(255), nullable=False)
    quantity_wasted = Column(Float)
    unit = Column(String(50))
    estimated_value = Column(Float)
    reason = Column(String(100))  # expired, over_purchased, spoiled, forgotten
    waste_date = Column(Date)
    category = Column(String(100))
    prevention_suggestions = Column(JSON, default=[])
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class FamilyGroup(Base):
    __tablename__ = "family_groups"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    owner_id = Column(Integer, ForeignKey("users.id"))
    invite_code = Column(String(20), unique=True)
    max_members = Column(Integer, default=6)
    shared_budget = Column(Float, default=0)
    settings = Column(JSON, default={})
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    members = relationship("UserGroupMapping", back_populates="family_group")

class UserGroupMapping(Base):
    __tablename__ = "user_group_mapping"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    group_id = Column(Integer, ForeignKey("family_groups.id", ondelete="CASCADE"))
    role = Column(String(50), default="member")
    joined_at = Column(DateTime(timezone=True), server_default=func.now())
    user = relationship("User", back_populates="family_memberships")
    family_group = relationship("FamilyGroup", back_populates="members")

class Recipe(Base):
    __tablename__ = "recipes"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text)
    cuisine = Column(String(100))
    difficulty = Column(String(50), default="medium")
    prep_time_minutes = Column(Integer)
    cook_time_minutes = Column(Integer)
    servings = Column(Integer, default=2)
    ingredients = Column(JSON, nullable=False)  # [{name, quantity, unit}]
    steps = Column(JSON, default=[])
    nutrition = Column(JSON, default={})
    image_url = Column(String(500))
    tags = Column(JSON, default=[])
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class PriceComparison(Base):
    __tablename__ = "price_comparisons"
    id = Column(Integer, primary_key=True, index=True)
    item_id = Column(Integer, ForeignKey("grocery_items.id"), index=True)
    store_name = Column(String(100))
    price = Column(Float, nullable=False)
    discount_percent = Column(Float, default=0)
    is_available = Column(Boolean, default=True)
    delivery_time_hours = Column(Float, default=24)
    recorded_at = Column(DateTime(timezone=True), server_default=func.now())
    item = relationship("GroceryItem", back_populates="price_comparisons")
