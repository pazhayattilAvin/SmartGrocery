from pydantic import BaseModel, EmailStr
from typing import Optional, List, Any, Dict
from datetime import datetime, date

# ─── AUTH ───────────────────────────────────────────────────────────────────
class UserCreate(BaseModel):
    email: EmailStr
    username: str
    password: str
    full_name: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class ForgotPasswordReq(BaseModel):
    email: EmailStr

class ResetPasswordReq(BaseModel):
    token: str
    new_password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: Dict[str, Any]

class UserOut(BaseModel):
    id: int
    email: str
    username: str
    is_active: bool
    role: str
    is_admin: bool
    created_at: datetime
    class Config:
        from_attributes = True

# ─── PROFILE ─────────────────────────────────────────────────────────────────
class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    monthly_budget: Optional[float] = None
    dietary_preference: Optional[str] = None
    household_size: Optional[int] = None
    shopping_frequency: Optional[str] = None
    ai_sensitivity: Optional[float] = None

class ProfileOut(BaseModel):
    id: int
    user_id: int
    full_name: Optional[str]
    phone: Optional[str]
    address: Optional[str]
    city: Optional[str]
    state: Optional[str]
    pincode: Optional[str]
    monthly_budget: float
    dietary_preference: Optional[str]
    household_size: int
    shopping_frequency: Optional[str]
    ai_sensitivity: float
    class Config:
        from_attributes = True

# ─── CATEGORY ────────────────────────────────────────────────────────────────
class CategoryOut(BaseModel):
    id: int
    name: str
    slug: str
    icon: Optional[str]
    color: Optional[str]
    description: Optional[str]
    class Config:
        from_attributes = True

# ─── GROCERY ITEM ────────────────────────────────────────────────────────────
class GroceryItemCreate(BaseModel):
    name: str
    brand: Optional[str] = None
    category_id: Optional[int] = None
    description: Optional[str] = None
    price: float
    mrp: Optional[float] = None
    unit: str = "piece"
    weight: Optional[str] = None
    image_url: Optional[str] = None
    is_available: bool = True
    stock_quantity: int = 100
    avg_shelf_life_days: int = 7
    tags: Optional[List[str]] = []
    nutrition_info: Optional[Dict[str, Any]] = {}

class GroceryItemUpdate(BaseModel):
    name: Optional[str] = None
    brand: Optional[str] = None
    category_id: Optional[int] = None
    description: Optional[str] = None
    price: Optional[float] = None
    mrp: Optional[float] = None
    unit: Optional[str] = None
    weight: Optional[str] = None
    image_url: Optional[str] = None
    is_available: Optional[bool] = None
    stock_quantity: Optional[int] = None
    avg_shelf_life_days: Optional[int] = None
    tags: Optional[List[str]] = None
    nutrition_info: Optional[Dict[str, Any]] = None

class GroceryItemOut(BaseModel):
    id: int
    name: str
    brand: Optional[str]
    category_id: Optional[int]
    description: Optional[str]
    price: float
    mrp: Optional[float]
    unit: str
    weight: Optional[str]
    image_url: Optional[str]
    is_available: bool
    stock_quantity: Optional[int] = 0
    avg_shelf_life_days: Optional[int] = 7
    tags: Optional[List[str]] = []
    nutrition_info: Optional[Dict[str, Any]] = {}
    class Config:
        from_attributes = True


# ─── INVENTORY ───────────────────────────────────────────────────────────────
class InventoryCreate(BaseModel):
    item_id: int
    quantity: float
    unit: Optional[str] = None
    purchase_date: Optional[date] = None
    expiry_date: Optional[date] = None
    location: Optional[str] = "pantry"
    notes: Optional[str] = None

class InventoryUpdate(BaseModel):
    quantity: Optional[float] = None
    expiry_date: Optional[date] = None
    status: Optional[str] = None
    notes: Optional[str] = None

class InventoryOut(BaseModel):
    id: int
    user_id: int
    item_id: int
    quantity: float
    unit: Optional[str]
    purchase_date: Optional[date]
    expiry_date: Optional[date]
    estimated_depletion_date: Optional[date]
    days_remaining: Optional[int]
    status: str
    location: str
    notes: Optional[str]
    class Config:
        from_attributes = True

# ─── ORDER ───────────────────────────────────────────────────────────────────
class CartItem(BaseModel):
    item_id: int
    quantity: float
    unit: Optional[str] = None

class CheckoutRequest(BaseModel):
    items: List[CartItem]
    delivery_address: str
    payment_method: str = "card"
    notes: Optional[str] = None

class OrderOut(BaseModel):
    id: int
    order_number: str
    status: str
    total_amount: float
    final_amount: float
    payment_method: str
    payment_status: str
    delivery_address: Optional[str]
    estimated_delivery: Optional[datetime]
    created_at: datetime
    class Config:
        from_attributes = True

# ─── RECOMMENDATION ──────────────────────────────────────────────────────────
class RecommendationOut(BaseModel):
    id: int
    item_id: int
    item_name: str
    reason: str
    reason_code: str
    confidence_score: float
    suggested_quantity: float
    suggested_unit: Optional[str]
    priority: int
    created_at: datetime
    class Config:
        from_attributes = True

# ─── NOTIFICATION ────────────────────────────────────────────────────────────
class NotificationOut(BaseModel):
    id: int
    title: str
    message: str
    type: str
    priority: str
    is_read: bool
    created_at: datetime
    class Config:
        from_attributes = True

# ─── BUDGET ──────────────────────────────────────────────────────────────────
class BudgetCreate(BaseModel):
    month: int
    year: int
    total_budget: float
    category_budgets: Optional[Dict[str, float]] = {}

class BudgetOut(BaseModel):
    id: int
    month: int
    year: int
    total_budget: float
    spent_amount: float
    remaining_amount: Optional[float]
    is_anomaly_detected: bool
    anomaly_description: Optional[str]
    class Config:
        from_attributes = True

# ─── WASTE LOG ───────────────────────────────────────────────────────────────
class WasteLogCreate(BaseModel):
    item_name: str
    quantity_wasted: float
    unit: Optional[str] = None
    estimated_value: Optional[float] = None
    reason: Optional[str] = "expired"
    waste_date: Optional[date] = None
    category: Optional[str] = None

class WasteLogOut(BaseModel):
    id: int
    item_name: str
    quantity_wasted: float
    unit: Optional[str]
    estimated_value: Optional[float]
    reason: str
    waste_date: Optional[date]
    category: Optional[str]
    created_at: datetime
    class Config:
        from_attributes = True

# ─── RECIPE ──────────────────────────────────────────────────────────────────
class RecipeOut(BaseModel):
    id: int
    name: str
    description: Optional[str]
    cuisine: Optional[str]
    difficulty: str
    prep_time_minutes: Optional[int]
    cook_time_minutes: Optional[int]
    servings: int
    ingredients: List[Dict[str, Any]]
    steps: List[str]
    tags: Optional[List[str]]
    class Config:
        from_attributes = True

# ─── FAMILY ──────────────────────────────────────────────────────────────────
class FamilyGroupCreate(BaseModel):
    name: str
    shared_budget: Optional[float] = 0

class FamilyGroupOut(BaseModel):
    id: int
    name: str
    invite_code: str
    max_members: int
    shared_budget: float
    created_at: datetime
    class Config:
        from_attributes = True
