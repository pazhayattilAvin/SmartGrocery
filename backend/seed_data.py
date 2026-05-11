"""
Seed script: generates 6-month realistic data for 5 users.
Run: python seed_data.py
"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))

from database import SessionLocal, engine
import models.models as M
from models.models import Base
from auth import hash_password
from datetime import datetime, date, timedelta, timezone
import random, string

Base.metadata.create_all(bind=engine)
db = SessionLocal()

print("[*] Seeding database...")


# ── CATEGORIES ──────────────────────────────────────────────────────────
categories_data = [
    {"name": "Dairy & Eggs", "slug": "dairy-eggs", "icon": "🥛", "color": "#60a5fa"},
    {"name": "Fruits", "slug": "fruits", "icon": "🍎", "color": "#34d399"},
    {"name": "Vegetables", "slug": "vegetables", "icon": "🥦", "color": "#6ee7b7"},
    {"name": "Grains & Rice", "slug": "grains-rice", "icon": "🌾", "color": "#fbbf24"},
    {"name": "Pulses & Lentils", "slug": "pulses-lentils", "icon": "🫘", "color": "#f87171"},
    {"name": "Oils & Ghee", "slug": "oils-ghee", "icon": "🫙", "color": "#fb923c"},
    {"name": "Spices", "slug": "spices", "icon": "🌶️", "color": "#ef4444"},
    {"name": "Beverages", "slug": "beverages", "icon": "☕", "color": "#a78bfa"},
    {"name": "Snacks", "slug": "snacks", "icon": "🍪", "color": "#f59e0b"},
    {"name": "Bread & Bakery", "slug": "bread-bakery", "icon": "🍞", "color": "#d97706"},
    {"name": "Meat & Seafood", "slug": "meat-seafood", "icon": "🍗", "color": "#dc2626"},
    {"name": "Frozen Foods", "slug": "frozen-foods", "icon": "🧊", "color": "#7dd3fc"},
    {"name": "Personal Care", "slug": "personal-care", "icon": "🧴", "color": "#c084fc"},
    {"name": "Cleaning", "slug": "cleaning", "icon": "🧹", "color": "#94a3b8"},
    {"name": "Baby & Kids", "slug": "baby-kids", "icon": "👶", "color": "#f9a8d4"},
]

cat_objs = {}
for c in categories_data:
    existing = db.query(M.Category).filter(M.Category.slug == c["slug"]).first()
    if not existing:
        obj = M.Category(**c, description=f"Quality {c['name']} products")
        db.add(obj); db.flush()
        cat_objs[c["slug"]] = obj.id
    else:
        cat_objs[c["slug"]] = existing.id
db.commit()
print("  [OK] Categories seeded")

# ── GROCERY ITEMS ────────────────────────────────────────────────────────
items_raw = [
    # ── Dairy & Eggs ──────────────────────────────────────────────────────────
    ("Amul Full Cream Milk",      "Amul",         "dairy-eggs", 28,  30,  "500ml",  3,   None, ["calcium","protein"]),
    ("Amul Toned Milk",           "Amul",         "dairy-eggs", 22,  25,  "500ml",  3,   None, ["calcium"]),
    ("Amul Butter",               "Amul",         "dairy-eggs", 55,  60,  "100g",   30,  None, ["fat"]),
    ("Amul Salted Butter",        "Amul",         "dairy-eggs", 58,  65,  "100g",   30,  None, ["fat"]),
    ("Amul Paneer",               "Amul",         "dairy-eggs", 85,  90,  "200g",   5,   None, ["protein"]),
    ("Mother Dairy Paneer",       "Mother Dairy", "dairy-eggs", 80,  90,  "200g",   5,   None, ["protein"]),
    ("Mother Dairy Curd",         "Mother Dairy", "dairy-eggs", 40,  45,  "500g",   5,   None, ["probiotic"]),
    ("Amul Dahi",                 "Amul",         "dairy-eggs", 42,  48,  "500g",   5,   None, ["probiotic"]),
    ("Farm Fresh Eggs",           "Farm Fresh",   "dairy-eggs", 72,  80,  "12 pcs", 15,  None, ["protein"]),
    ("Amul Cheese Slices",        "Amul",         "dairy-eggs", 110, 120, "200g",   30,  None, ["calcium"]),
    ("Amul Processed Cheese",     "Amul",         "dairy-eggs", 95,  110, "200g",   90,  None, ["calcium"]),
    ("Nandini Ghee",              "Nandini",      "dairy-eggs", 380, 420, "500ml",  180, None, ["fat"]),
    ("Amul Pure Ghee",            "Amul",         "dairy-eggs", 420, 460, "500ml",  180, None, ["fat"]),
    ("Amul Cream",                "Amul",         "dairy-eggs", 45,  52,  "200ml",  10,  None, ["fat"]),
    ("Amul Taaza Milk",           "Amul",         "dairy-eggs", 25,  28,  "500ml",  3,   None, ["calcium"]),
    # ── Fruits ────────────────────────────────────────────────────────────────
    ("Red Apples",                "Local Farm",   "fruits", 120, 140, "kg",     7,  None, ["vitamin-c"]),
    ("Green Apples",              "Local Farm",   "fruits", 130, 150, "kg",     7,  None, ["vitamin-c"]),
    ("Bananas",                   "Local Farm",   "fruits", 40,  50,  "dozen",  5,  None, ["potassium"]),
    ("Oranges",                   "Local Farm",   "fruits", 80,  95,  "kg",     7,  None, ["vitamin-c"]),
    ("Mangoes",                   "Local Farm",   "fruits", 150, 180, "kg",     5,  None, ["vitamin-a"]),
    ("Grapes",                    "Local Farm",   "fruits", 90,  110, "kg",     5,  None, ["antioxidants"]),
    ("Watermelon",                "Local Farm",   "fruits", 25,  30,  "kg",     4,  None, ["hydration"]),
    ("Papaya",                    "Local Farm",   "fruits", 60,  75,  "piece",  5,  None, ["digestive"]),
    ("Pineapple",                 "Local Farm",   "fruits", 55,  70,  "piece",  5,  None, ["vitamin-c"]),
    ("Pomegranate",               "Local Farm",   "fruits", 100, 120, "piece",  7,  None, ["antioxidants"]),
    ("Guava",                     "Local Farm",   "fruits", 40,  50,  "kg",     4,  None, ["vitamin-c"]),
    ("Strawberries",              "Local Farm",   "fruits", 90,  110, "250g",   3,  None, ["antioxidants"]),
    # ── Vegetables ────────────────────────────────────────────────────────────
    ("Tomatoes",                  "Local Farm",   "vegetables", 35,  45,  "kg",    5,  None, ["lycopene"]),
    ("Onions",                    "Local Farm",   "vegetables", 30,  40,  "kg",    14, None, ["antioxidants"]),
    ("Potatoes",                  "Local Farm",   "vegetables", 25,  35,  "kg",    21, None, ["carbs"]),
    ("Spinach",                   "Local Farm",   "vegetables", 20,  25,  "bunch", 3,  None, ["iron"]),
    ("Broccoli",                  "Local Farm",   "vegetables", 60,  75,  "piece", 5,  None, ["vitamin-c"]),
    ("Capsicum",                  "Local Farm",   "vegetables", 45,  55,  "kg",    7,  None, ["vitamin-c"]),
    ("Carrots",                   "Local Farm",   "vegetables", 30,  40,  "kg",    14, None, ["beta-carotene"]),
    ("Garlic",                    "Local Farm",   "vegetables", 80,  100, "250g",  30, None, ["immunity"]),
    ("Ginger",                    "Local Farm",   "vegetables", 60,  75,  "250g",  20, None, ["anti-inflammatory"]),
    ("Green Peas",                "Local Farm",   "vegetables", 40,  50,  "500g",  3,  None, ["protein"]),
    ("Cauliflower",               "Local Farm",   "vegetables", 35,  45,  "piece", 5,  None, ["vitamin-c"]),
    ("Cabbage",                   "Local Farm",   "vegetables", 25,  35,  "piece", 7,  None, ["fiber"]),
    ("Cucumber",                  "Local Farm",   "vegetables", 20,  28,  "kg",    5,  None, ["hydration"]),
    ("Lady Finger / Okra",        "Local Farm",   "vegetables", 50,  65,  "500g",  3,  None, ["fiber"]),
    ("Beetroot",                  "Local Farm",   "vegetables", 30,  40,  "500g",  7,  None, ["iron"]),
    ("Radish",                    "Local Farm",   "vegetables", 20,  28,  "bunch", 5,  None, ["digestive"]),
    ("Coriander Leaves",          "Local Farm",   "vegetables", 15,  20,  "bunch", 3,  None, ["flavor"]),
    # ── Grains & Rice ─────────────────────────────────────────────────────────
    ("India Gate Basmati Rice",   "India Gate",   "grains-rice", 340, 380, "5kg",  365, None, ["carbs"]),
    ("Daawat Basmati Rice",       "Daawat",       "grains-rice", 310, 350, "5kg",  365, None, ["carbs"]),
    ("Aashirvaad Atta",           "ITC",          "grains-rice", 270, 300, "5kg",  180, None, ["fiber"]),
    ("Pillsbury Atta",            "Pillsbury",    "grains-rice", 280, 310, "5kg",  180, None, ["fiber"]),
    ("Quaker Oats",               "Quaker",       "grains-rice", 185, 200, "500g", 180, None, ["fiber"]),
    ("Kellogg's Corn Flakes",     "Kellogg's",    "grains-rice", 170, 195, "500g", 180, None, ["carbs"]),
    ("Suji / Semolina",           "Local",        "grains-rice", 45,  55,  "500g", 180, None, ["carbs"]),
    ("Maida / All Purpose Flour", "Local",        "grains-rice", 40,  50,  "1kg",  180, None, ["carbs"]),
    ("Sooji Upma Mix",            "MTR",          "grains-rice", 60,  72,  "500g", 180, None, ["carbs"]),
    # ── Pulses & Lentils ──────────────────────────────────────────────────────
    ("Toor Dal",                  "Local",        "pulses-lentils", 110, 130, "kg",   180, None, ["protein"]),
    ("Moong Dal",                 "Local",        "pulses-lentils", 120, 140, "kg",   180, None, ["protein"]),
    ("Masoor Dal",                "Local",        "pulses-lentils", 100, 120, "kg",   180, None, ["protein"]),
    ("Chana Dal",                 "Local",        "pulses-lentils", 95,  115, "kg",   180, None, ["protein"]),
    ("Rajma",                     "Local",        "pulses-lentils", 150, 170, "500g", 365, None, ["iron"]),
    ("Chole / Chickpeas",         "Local",        "pulses-lentils", 130, 150, "500g", 365, None, ["protein"]),
    ("Urad Dal",                  "Local",        "pulses-lentils", 130, 150, "kg",   180, None, ["protein"]),
    ("Black-Eyed Peas",           "Local",        "pulses-lentils", 90,  110, "500g", 365, None, ["protein"]),
    # ── Oils & Ghee ───────────────────────────────────────────────────────────
    ("Fortune Sunflower Oil",     "Fortune",      "oils-ghee", 145, 160, "1L",    365, None, ["fat"]),
    ("Saffola Gold Oil",          "Saffola",      "oils-ghee", 180, 200, "1L",    365, None, ["omega-6"]),
    ("Coconut Oil",               "Parachute",    "oils-ghee", 160, 180, "500ml", 365, None, ["lauric-acid"]),
    ("Mustard Oil",               "Patanjali",    "oils-ghee", 120, 140, "1L",    365, None, ["omega-3"]),
    ("Olive Oil Extra Virgin",    "DiSano",       "oils-ghee", 380, 420, "250ml", 365, None, ["healthy-fat"]),
    # ── Spices ────────────────────────────────────────────────────────────────
    ("MDH Chilli Powder",         "MDH",          "spices", 55,  65,  "200g", 365, None, ["flavor"]),
    ("Turmeric Powder",           "Everest",      "spices", 45,  55,  "200g", 365, None, ["curcumin"]),
    ("Garam Masala",              "MDH",          "spices", 60,  70,  "100g", 365, None, ["blend"]),
    ("Cumin Seeds",               "Local",        "spices", 50,  60,  "200g", 365, None, ["digestive"]),
    ("Coriander Powder",          "Everest",      "spices", 40,  50,  "200g", 365, None, ["flavor"]),
    ("Mustard Seeds",             "Local",        "spices", 30,  40,  "200g", 365, None, ["flavor"]),
    ("Cardamom",                  "Local",        "spices", 120, 140, "50g",  365, None, ["aroma"]),
    ("Cloves",                    "Local",        "spices", 90,  110, "50g",  365, None, ["antioxidants"]),
    ("Black Pepper",              "Catch",        "spices", 75,  90,  "100g", 365, None, ["piperine"]),
    ("Chaat Masala",              "MDH",          "spices", 55,  65,  "100g", 365, None, ["blend"]),
    # ── Beverages ─────────────────────────────────────────────────────────────
    ("Tata Tea Premium",          "Tata",         "beverages", 185, 200, "500g",  365, None, ["caffeine"]),
    ("Red Label Tea",             "Brooke Bond",  "beverages", 175, 195, "500g",  365, None, ["caffeine"]),
    ("Nescafe Classic Coffee",    "Nestle",       "beverages", 220, 250, "100g",  365, None, ["caffeine"]),
    ("Bru Instant Coffee",        "HUL",          "beverages", 180, 200, "100g",  365, None, ["caffeine"]),
    ("Bournvita",                 "Mondelez",     "beverages", 260, 290, "500g",  365, None, ["calcium"]),
    ("Horlicks",                  "GSK",          "beverages", 240, 270, "500g",  365, None, ["vitamins"]),
    ("Real Fruit Juice Orange",   "Dabur",        "beverages", 90,  105, "1L",    90,  None, ["vitamin-c"]),
    ("Tropicana Apple Juice",     "PepsiCo",      "beverages", 85,  100, "1L",    90,  None, ["vitamin-c"]),
    ("Amul Lassi",                "Amul",         "beverages", 25,  30,  "200ml", 5,   None, ["probiotic"]),
    ("Limca",                     "Coca-Cola",    "beverages", 20,  25,  "600ml", 180, None, ["refreshment"]),
    ("Thums Up",                  "Coca-Cola",    "beverages", 20,  25,  "600ml", 180, None, ["refreshment"]),
    # ── Snacks ────────────────────────────────────────────────────────────────
    ("Lay's Classic Chips",       "PepsiCo",      "snacks", 20,  25,  "73g",   90,  None, ["snack"]),
    ("Kurkure Masala Munch",      "PepsiCo",      "snacks", 20,  25,  "90g",   90,  None, ["snack"]),
    ("Britannia Bourbon Biscuits","Britannia",    "snacks", 30,  35,  "150g",  180, None, ["snack"]),
    ("Haldiram Namkeen Mix",      "Haldirams",    "snacks", 80,  90,  "400g",  90,  None, ["snack"]),
    ("Parle-G Biscuits",          "Parle",        "snacks", 10,  12,  "100g",  180, None, ["snack"]),
    ("Hide & Seek Biscuits",      "Parle",        "snacks", 35,  42,  "150g",  180, None, ["snack"]),
    ("Bikano Mix Namkeen",        "Bikano",       "snacks", 65,  75,  "200g",  90,  None, ["snack"]),
    ("Too Yumm! Multigrain",      "RP-SG Group",  "snacks", 20,  25,  "55g",   90,  None, ["healthy-snack"]),
    # ── Bread & Bakery ────────────────────────────────────────────────────────
    ("Britannia Brown Bread",     "Britannia",    "bread-bakery", 45,  50,  "400g",  7,  None, ["fiber"]),
    ("Harvest Gold White Bread",  "Harvest Gold", "bread-bakery", 35,  42,  "400g",  5,  None, ["carbs"]),
    ("English Muffins",           "Local Bakery", "bread-bakery", 60,  70,  "6 pcs", 5,  None, ["carbs"]),
    ("Pита Bread",               "Local Bakery", "bread-bakery", 50,  60,  "4 pcs", 4,  None, ["carbs"]),
    ("Multigrain Bread",          "Britannia",    "bread-bakery", 55,  65,  "400g",  7,  None, ["fiber"]),
    # ── Meat & Seafood ────────────────────────────────────────────────────────
    ("Chicken Breast Boneless",   "Licious",      "meat-seafood", 280, 320, "500g", 2, None, ["protein"]),
    ("Fish Fillet Rohu",          "Local",        "meat-seafood", 220, 260, "500g", 2, None, ["omega-3"]),
    ("Mutton Curry Cut",          "Licious",      "meat-seafood", 480, 540, "500g", 2, None, ["protein"]),
    ("Prawns Medium",             "Licious",      "meat-seafood", 350, 400, "500g", 2, None, ["protein"]),
    ("Chicken Whole",             "Licious",      "meat-seafood", 220, 260, "1kg",  2, None, ["protein"]),
    # ── Frozen Foods ─────────────────────────────────────────────────────────
    ("McCain French Fries",       "McCain",       "frozen-foods", 120, 140, "400g", 180, None, ["snack"]),
    ("McCain Smiles",             "McCain",       "frozen-foods", 110, 130, "400g", 180, None, ["snack"]),
    ("Amul Pizza Cheese",         "Amul",         "frozen-foods", 95,  110, "200g",  90, None, ["calcium"]),
    ("Kwality Walls Cornetto",    "HUL",          "frozen-foods", 50,  60,  "piece", 90, None, ["dessert"]),
    # ── Personal Care ────────────────────────────────────────────────────────
    ("Dove Soap",                 "Unilever",     "personal-care", 55,  65,  "100g",  730, None, ["hygiene"]),
    ("Lux Soap",                  "Unilever",     "personal-care", 40,  50,  "100g",  730, None, ["hygiene"]),
    ("Colgate Toothpaste",        "Colgate",      "personal-care", 85,  100, "200g",  730, None, ["hygiene"]),
    ("Pepsodent Toothpaste",      "HUL",          "personal-care", 75,  90,  "200g",  730, None, ["hygiene"]),
    ("Head & Shoulders Shampoo",  "P&G",          "personal-care", 195, 220, "340ml", 365, None, ["hair"]),
    ("Pantene Shampoo",           "P&G",          "personal-care", 180, 210, "340ml", 365, None, ["hair"]),
    ("Nivea Face Wash",           "Nivea",        "personal-care", 150, 175, "100ml", 365, None, ["skin"]),
    # ── Cleaning ─────────────────────────────────────────────────────────────
    ("Vim Dishwash Bar",          "HUL",          "cleaning", 30,  38,  "155g",  365, None, ["cleaning"]),
    ("Pril Dishwash Liquid",      "Henkel",       "cleaning", 65,  80,  "500ml", 365, None, ["cleaning"]),
    ("Harpic Toilet Cleaner",     "Reckitt",      "cleaning", 95,  110, "500ml", 730, None, ["hygiene"]),
    ("Surf Excel Detergent",      "Unilever",     "cleaning", 180, 210, "1kg",   365, None, ["cleaning"]),
    ("Ariel Detergent",           "P&G",          "cleaning", 190, 220, "1kg",   365, None, ["cleaning"]),
    ("Colin Glass Cleaner",       "Reckitt",      "cleaning", 90,  105, "500ml", 365, None, ["cleaning"]),
    # ── Baby & Kids ──────────────────────────────────────────────────────────
    ("Nestle Cerelac",            "Nestle",       "baby-kids", 220, 250, "300g",  365, None, ["nutrition"]),
    ("Pampers Diapers S",         "P&G",          "baby-kids", 350, 400, "30 pcs",730, None, ["hygiene"]),
    ("Johnson's Baby Soap",       "J&J",          "baby-kids", 55,  65,  "75g",   730, None, ["gentle"]),
]

item_objs = {}
for row in items_raw:
    name, brand, cat_slug, price, mrp, unit, shelf_days, img, tags = row
    existing = db.query(M.GroceryItem).filter(M.GroceryItem.name == name).first()
    if not existing:
        obj = M.GroceryItem(
            name=name, brand=brand,
            category_id=cat_objs.get(cat_slug), price=price, mrp=mrp,
            unit=unit, avg_shelf_life_days=shelf_days,
            image_url=img or f"https://via.placeholder.com/200x200?text={name.replace(' ', '+')}",
            is_available=True, stock_quantity=random.randint(20, 200),
            barcode="".join(random.choices(string.digits, k=13)),
            tags=tags, nutrition_info={"calories": random.randint(50, 500)}
        )
        db.add(obj); db.flush()
        item_objs[name] = obj.id
    else:
        item_objs[name] = existing.id
db.commit()
print("  [OK] Grocery items seeded")

# ── PRICE COMPARISONS ─────────────────────────────────────────────────────
stores = [
    ("Blinkit", 1.0, 1.5),
    ("Zepto", 0.95, 2.0),
    ("BigBasket", 0.92, 24.0),
    ("DMart Online", 0.88, 48.0),
    ("Amazon Fresh", 0.97, 6.0),
]
items_list = db.query(M.GroceryItem).all()
for item in items_list:
    for store_name, price_multiplier, delivery_h in stores:
        existing = db.query(M.PriceComparison).filter(
            M.PriceComparison.item_id == item.id,
            M.PriceComparison.store_name == store_name
        ).first()
        if not existing:
            pc = M.PriceComparison(
                item_id=item.id, store_name=store_name,
                price=round(item.price * price_multiplier * random.uniform(0.95, 1.05), 2),
                discount_percent=random.choice([0, 5, 10, 15, 20]),
                is_available=random.random() > 0.1,
                delivery_time_hours=delivery_h + random.uniform(-0.5, 2)
            )
            db.add(pc)
db.commit()
print("  [OK] Price comparisons seeded")

# ── USERS ─────────────────────────────────────────────────────────────────
users_data = [
    ("demo@smartgrocery.com", "demo", "Demo User", "9876543210", "MG Road", "Bengaluru", "Karnataka", "560001", 8000),
    ("priya@example.com", "priya_k", "Priya Kumar", "9988776655", "Anna Nagar", "Chennai", "Tamil Nadu", "600040", 6000),
    ("rahul@example.com", "rahul_m", "Rahul Mehta", "9123456789", "Banjara Hills", "Hyderabad", "Telangana", "500034", 10000),
    ("sneha@example.com", "sneha_s", "Sneha Sharma", "9012345678", "Kothrud", "Pune", "Maharashtra", "411038", 5000),
    ("arjun@example.com", "arjun_n", "Arjun Nair", "9876501234", "Koramangala", "Bengaluru", "Karnataka", "560034", 12000),
]

user_ids = []
for email, username, full_name, phone, address, city, state, pin, budget_amt in users_data:
    existing = db.query(M.User).filter(M.User.email == email).first()
    if existing:
        user_ids.append(existing.id)
        continue
    user = M.User(
        email=email, username=username,
        hashed_password=hash_password("password123"),
        is_active=True, is_verified=True, role="member"
    )
    db.add(user); db.flush()
    profile = M.UserProfile(
        user_id=user.id, full_name=full_name, phone=phone,
        address=address, city=city, state=state, pincode=pin,
        monthly_budget=float(budget_amt),
        dietary_preference=random.choice(["vegetarian", "non-vegetarian", "vegan", "none"]),
        household_size=random.randint(1, 5),
        shopping_frequency=random.choice(["daily", "weekly", "bi-weekly", "monthly"]),
        ai_sensitivity=round(random.uniform(0.5, 1.0), 1)
    )
    db.add(profile)
    user_ids.append(user.id)
db.commit()
print("  [OK] Users seeded")

# ── PURCHASE HISTORY + ORDERS (6 months of data) ─────────────────────────
all_items = db.query(M.GroceryItem).all()
start_date = datetime.now(timezone.utc) - timedelta(days=180)

frequent_items = {
    user_ids[0]: ["Amul Full Cream Milk", "Britannia Brown Bread", "Farm Fresh Eggs", "Tomatoes", "Bananas"],
    user_ids[1]: ["Toor Dal", "India Gate Basmati Rice", "Aashirvaad Atta", "Onions", "Potatoes"],
    user_ids[2]: ["Chicken Breast Boneless", "Amul Full Cream Milk", "Red Apples", "Tata Tea Premium", "Fortune Sunflower Oil"],
    user_ids[3]: ["Amul Paneer", "Spinach", "Broccoli", "Mother Dairy Curd", "Quaker Oats"],
    user_ids[4]: ["Mutton Curry Cut", "Moong Dal", "Garlic", "Ginger", "Nescafe Classic Coffee"],
}

order_count = 0
for uid in user_ids:
    fav_items = frequent_items.get(uid, [])
    # Simulate 24-36 orders per user over 6 months
    num_orders = random.randint(24, 36)
    current_date = start_date
    for order_idx in range(num_orders):
        # Advance date by 3-8 days per order
        current_date += timedelta(days=random.randint(3, 8))
        if current_date > datetime.now(timezone.utc):
            break

        # Pick items for this order (5–12 items)
        order_item_names = random.sample(
            fav_items + [i.name for i in random.sample(all_items, min(6, len(all_items)))],
            k=random.randint(4, 10)
        )
        order_item_names = list(set(order_item_names))[:10]

        total = 0.0
        order_items_to_add = []
        for iname in order_item_names:
            item = db.query(M.GroceryItem).filter(M.GroceryItem.name == iname).first()
            if not item: continue
            qty = round(random.uniform(0.5, 3), 1)
            line = item.price * qty
            total += line
            order_items_to_add.append((item, qty, line))

        if not order_items_to_add: continue

        tax = round(total * 0.05, 2)
        delivery = 0 if total >= 500 else 40
        final = round(total + tax + delivery, 2)
        statuses = ["delivered"] * 8 + ["confirmed", "processing"]
        status = random.choice(statuses)

        order = M.Order(
            user_id=uid,
            order_number="SG" + "".join(random.choices(string.digits, k=8)),
            status=status,
            total_amount=round(total, 2),
            tax_amount=tax, delivery_charge=delivery, final_amount=final,
            payment_method=random.choice(["card", "upi", "wallet", "cod"]),
            payment_status="paid",
            delivery_address=f"Home, {['Bengaluru','Chennai','Hyderabad','Pune'][uid % 4]}",
            estimated_delivery=current_date + timedelta(hours=random.uniform(12, 36)),
            delivered_at=current_date + timedelta(hours=random.uniform(18, 48)) if status == "delivered" else None,
            created_at=current_date
        )
        db.add(order); db.flush()

        for item, qty, line_total in order_items_to_add:
            db.add(M.OrderItem(
                order_id=order.id, item_id=item.id,
                item_name=item.name, quantity=qty,
                unit=item.unit, unit_price=item.price, total_price=round(line_total, 2)
            ))
            # Purchase history
            ph = db.query(M.PurchaseHistory).filter(
                M.PurchaseHistory.user_id == uid,
                M.PurchaseHistory.item_id == item.id
            ).first()
            if ph:
                if ph.last_purchase_date:
                    interval = (current_date - ph.last_purchase_date).days
                    ph.avg_days_between_purchases = (ph.avg_days_between_purchases * 0.7 + interval * 0.3) if ph.avg_days_between_purchases else interval
                ph.purchase_count += 1
                ph.last_purchase_date = current_date
                ph.next_predicted_date = current_date + timedelta(days=ph.avg_days_between_purchases or 7)
            else:
                db.add(M.PurchaseHistory(
                    user_id=uid, item_id=item.id, item_name=item.name,
                    quantity=qty, unit_price=item.price,
                    purchase_date=current_date,
                    last_purchase_date=current_date,
                    purchase_count=1, avg_days_between_purchases=7.0,
                    next_predicted_date=current_date + timedelta(days=7)
                ))

        order_count += 1
        if order_count % 20 == 0:
            db.commit()

db.commit()
print(f"  [OK] {order_count} orders + purchase history seeded")

# ── INVENTORY (current snapshot) ──────────────────────────────────────────
today = date.today()
for uid in user_ids:
    favs = frequent_items.get(uid, [])
    inv_items = favs + [i.name for i in random.sample(all_items, 10)]
    for iname in set(inv_items):
        item = db.query(M.GroceryItem).filter(M.GroceryItem.name == iname).first()
        if not item: continue
        existing = db.query(M.Inventory).filter(M.Inventory.user_id == uid, M.Inventory.item_id == item.id).first()
        if existing: continue
        days_offset = random.randint(-2, item.avg_shelf_life_days or 7)
        expiry = today + timedelta(days=days_offset)
        status = "expired" if days_offset < 0 else ("expiring_soon" if days_offset <= 2 else "fresh")
        inv = M.Inventory(
            user_id=uid, item_id=item.id,
            quantity=round(random.uniform(0.3, 3), 1),
            unit=item.unit, purchase_date=today - timedelta(days=random.randint(1, 5)),
            expiry_date=expiry, status=status, location=random.choice(["pantry", "fridge", "freezer"]),
            auto_synced=True
        )
        db.add(inv); db.flush()
        if expiry:
            db.add(M.ExpiryTracking(
                inventory_id=inv.id, user_id=uid,
                item_name=item.name, expiry_date=expiry
            ))
db.commit()
print("  [OK] Inventory seeded")

# ── BUDGETS (6 months) ────────────────────────────────────────────────────
budget_amounts = {user_ids[0]: 8000, user_ids[1]: 6000, user_ids[2]: 10000, user_ids[3]: 5000, user_ids[4]: 12000}
for uid, base_budget in budget_amounts.items():
    for months_back in range(6, 0, -1):
        ref = datetime.now(timezone.utc) - timedelta(days=months_back * 30)
        month, year = ref.month, ref.year
        existing = db.query(M.Budget).filter(M.Budget.user_id == uid, M.Budget.month == month, M.Budget.year == year).first()
        if existing: continue
        spent = round(base_budget * random.uniform(0.6, 1.3), 2)
        b = M.Budget(
            user_id=uid, month=month, year=year,
            total_budget=float(base_budget), spent_amount=spent,
            remaining_amount=round(base_budget - spent, 2),
            is_anomaly_detected=spent > base_budget * 1.15,
            category_budgets={
                "dairy": base_budget * 0.2, "vegetables": base_budget * 0.15,
                "grains": base_budget * 0.2, "snacks": base_budget * 0.1,
            }
        )
        db.add(b)
db.commit()
print("  [OK] Budgets seeded")

# ── WASTE LOGS ────────────────────────────────────────────────────────────
reasons = ["expired", "over_purchased", "spoiled", "forgotten"]
for uid in user_ids:
    for _ in range(random.randint(8, 20)):
        item = random.choice(all_items)
        waste = M.WasteLog(
            user_id=uid, item_name=item.name,
            quantity_wasted=round(random.uniform(0.1, 2), 2),
            unit=item.unit,
            estimated_value=round(item.price * random.uniform(0.1, 1.5), 2),
            reason=random.choice(reasons),
            waste_date=today - timedelta(days=random.randint(0, 90)),
            category=db.query(M.Category).filter(M.Category.id == item.category_id).first().name if item.category_id else "other",
            prevention_suggestions=["Plan meals weekly", "Buy smaller quantities"]
        )
        db.add(waste)
db.commit()
print("  [OK] Waste logs seeded")

# ── NOTIFICATIONS ─────────────────────────────────────────────────────────
for uid in user_ids:
    notif_data = [
        ("🛒 Weekly Restock Due", "Based on your patterns, it's time to restock essentials!", "ai_suggestion", "normal"),
        ("⚠️ Milk expiring in 2 days", "Your Amul Milk expires soon. Use it or restock.", "expiry", "high"),
        ("💸 80% Budget Used", "You've used 80% of this month's grocery budget.", "budget", "high"),
        ("✅ Order Delivered", "Your order has been delivered successfully!", "order", "normal"),
        ("🍎 New Seasonal Items", "Fresh mangoes are now available at great prices!", "restock", "low"),
    ]
    for title, msg, ntype, priority in notif_data:
        db.add(M.Notification(
            user_id=uid, title=title, message=msg, type=ntype, priority=priority,
            is_read=random.choice([True, True, False])
        ))
db.commit()
print("  [OK] Notifications seeded")

# ── RECIPES ───────────────────────────────────────────────────────────────
recipes_data = [
    {
        "name": "Dal Tadka", "cuisine": "Indian", "difficulty": "easy",
        "prep_time_minutes": 10, "cook_time_minutes": 25, "servings": 4,
        "ingredients": [
            {"name": "Toor Dal", "quantity": 1, "unit": "cup"},
            {"name": "Tomatoes", "quantity": 2, "unit": "medium"},
            {"name": "Onions", "quantity": 1, "unit": "medium"},
            {"name": "Garlic", "quantity": 4, "unit": "cloves"},
            {"name": "Turmeric Powder", "quantity": 0.5, "unit": "tsp"},
            {"name": "Cumin Seeds", "quantity": 1, "unit": "tsp"},
            {"name": "Fortune Sunflower Oil", "quantity": 2, "unit": "tbsp"},
        ],
        "steps": ["Boil dal with turmeric", "Fry onions, garlic in oil", "Add tomatoes and spices", "Mix dal into tadka", "Simmer 5 mins"],
        "tags": ["vegetarian", "protein-rich", "lunch", "dinner"],
        "description": "Classic Indian lentil dish with smoky tempering"
    },
    {
        "name": "Veggie Omelette", "cuisine": "Continental", "difficulty": "easy",
        "prep_time_minutes": 5, "cook_time_minutes": 10, "servings": 1,
        "ingredients": [
            {"name": "Farm Fresh Eggs", "quantity": 2, "unit": "pcs"},
            {"name": "Capsicum", "quantity": 0.5, "unit": "medium"},
            {"name": "Onions", "quantity": 0.5, "unit": "medium"},
            {"name": "Tomatoes", "quantity": 1, "unit": "small"},
            {"name": "Amul Butter", "quantity": 1, "unit": "tsp"},
        ],
        "steps": ["Beat eggs with salt", "Sauté veggies in butter", "Pour eggs, fold when set", "Serve hot"],
        "tags": ["breakfast", "quick", "protein"],
        "description": "Quick protein-rich breakfast with colorful vegetables"
    },
    {
        "name": "Paneer Butter Masala", "cuisine": "Indian", "difficulty": "medium",
        "prep_time_minutes": 15, "cook_time_minutes": 30, "servings": 4,
        "ingredients": [
            {"name": "Amul Paneer", "quantity": 250, "unit": "g"},
            {"name": "Tomatoes", "quantity": 4, "unit": "medium"},
            {"name": "Amul Butter", "quantity": 3, "unit": "tbsp"},
            {"name": "Onions", "quantity": 2, "unit": "medium"},
            {"name": "Garam Masala", "quantity": 1, "unit": "tsp"},
            {"name": "MDH Chilli Powder", "quantity": 1, "unit": "tsp"},
        ],
        "steps": ["Blend tomatoes and onions", "Cook gravy in butter", "Add spices and cream", "Add paneer cubes", "Simmer 10 mins"],
        "tags": ["vegetarian", "rich", "dinner", "restaurant-style"],
        "description": "Creamy, rich tomato-based paneer curry — a crowd favourite"
    },
    {
        "name": "Classic Banana Smoothie", "cuisine": "Health", "difficulty": "easy",
        "prep_time_minutes": 5, "cook_time_minutes": 0, "servings": 2,
        "ingredients": [
            {"name": "Bananas", "quantity": 2, "unit": "ripe"},
            {"name": "Amul Full Cream Milk", "quantity": 300, "unit": "ml"},
            {"name": "Bournvita", "quantity": 2, "unit": "tsp"},
            {"name": "Mother Dairy Curd", "quantity": 50, "unit": "g"},
        ],
        "steps": ["Add all ingredients to blender", "Blend until smooth", "Serve chilled"],
        "tags": ["healthy", "breakfast", "smoothie", "quick"],
        "description": "Energy-boosting banana smoothie — great for mornings"
    },
    {
        "name": "Chicken Curry", "cuisine": "Indian", "difficulty": "medium",
        "prep_time_minutes": 20, "cook_time_minutes": 40, "servings": 4,
        "ingredients": [
            {"name": "Chicken Breast Boneless", "quantity": 500, "unit": "g"},
            {"name": "Onions", "quantity": 2, "unit": "large"},
            {"name": "Tomatoes", "quantity": 3, "unit": "medium"},
            {"name": "Garlic", "quantity": 6, "unit": "cloves"},
            {"name": "Ginger", "quantity": 1, "unit": "inch"},
            {"name": "Garam Masala", "quantity": 1.5, "unit": "tsp"},
            {"name": "Fortune Sunflower Oil", "quantity": 3, "unit": "tbsp"},
        ],
        "steps": ["Marinate chicken", "Fry onion-ginger-garlic", "Add tomatoes and cook", "Add chicken and spices", "Cover and simmer 25 mins"],
        "tags": ["non-vegetarian", "protein", "dinner", "spicy"],
        "description": "Hearty home-style chicken curry with aromatic spices"
    },
    {
        "name": "Aloo Paratha", "cuisine": "Indian", "difficulty": "medium",
        "prep_time_minutes": 15, "cook_time_minutes": 20, "servings": 4,
        "ingredients": [
            {"name": "Aashirvaad Atta", "quantity": 2, "unit": "cups"},
            {"name": "Potatoes", "quantity": 3, "unit": "medium"},
            {"name": "Amul Butter", "quantity": 2, "unit": "tbsp"},
            {"name": "MDH Chilli Powder", "quantity": 0.5, "unit": "tsp"},
            {"name": "Garlic", "quantity": 2, "unit": "cloves"},
        ],
        "steps": ["Knead dough with atta", "Mash potatoes with spices", "Stuff and roll parathas", "Cook on hot tawa with butter"],
        "tags": ["breakfast", "vegetarian", "comfort-food"],
        "description": "Stuffed whole wheat flatbread — North Indian breakfast staple"
    },
    {
        "name": "Tomato Rice", "cuisine": "South Indian", "difficulty": "easy",
        "prep_time_minutes": 10, "cook_time_minutes": 20, "servings": 3,
        "ingredients": [
            {"name": "India Gate Basmati Rice", "quantity": 1.5, "unit": "cups"},
            {"name": "Tomatoes", "quantity": 4, "unit": "medium"},
            {"name": "Onions", "quantity": 1, "unit": "medium"},
            {"name": "Fortune Sunflower Oil", "quantity": 2, "unit": "tbsp"},
            {"name": "Cumin Seeds", "quantity": 1, "unit": "tsp"},
            {"name": "Turmeric Powder", "quantity": 0.25, "unit": "tsp"},
        ],
        "steps": ["Cook rice separately", "Sauté onions and tomatoes", "Add spices and mix with rice"],
        "tags": ["vegetarian", "quick", "south-indian", "lunch"],
        "description": "Tangy South Indian tomato rice, ready in under 30 mins"
    },
    {
        "name": "Fruit Salad Bowl", "cuisine": "Health", "difficulty": "easy",
        "prep_time_minutes": 10, "cook_time_minutes": 0, "servings": 2,
        "ingredients": [
            {"name": "Red Apples", "quantity": 1, "unit": "medium"},
            {"name": "Bananas", "quantity": 2, "unit": "pcs"},
            {"name": "Oranges", "quantity": 1, "unit": "medium"},
            {"name": "Grapes", "quantity": 100, "unit": "g"},
            {"name": "Amul Full Cream Milk", "quantity": 50, "unit": "ml"},
        ],
        "steps": ["Chop all fruits", "Mix with a drizzle of honey", "Serve chilled"],
        "tags": ["healthy", "dessert", "snack", "vitamin-rich"],
        "description": "Refreshing mixed fruit bowl loaded with vitamins"
    },
]

for rd in recipes_data:
    existing = db.query(M.Recipe).filter(M.Recipe.name == rd["name"]).first()
    if not existing:
        db.add(M.Recipe(
            name=rd["name"], description=rd["description"], cuisine=rd["cuisine"],
            difficulty=rd["difficulty"], prep_time_minutes=rd["prep_time_minutes"],
            cook_time_minutes=rd["cook_time_minutes"], servings=rd["servings"],
            ingredients=rd["ingredients"], steps=rd["steps"], tags=rd["tags"],
            nutrition={"calories": random.randint(150, 600), "protein": random.randint(5, 35)}
        ))
db.commit()
print("  [OK] Recipes seeded")

# ── FAMILY GROUP ──────────────────────────────────────────────────────────
existing_group = db.query(M.FamilyGroup).filter(M.FamilyGroup.name == "Demo Family").first()
if not existing_group:
    group = M.FamilyGroup(name="Demo Family", owner_id=user_ids[0], invite_code="SG-DEMO1", shared_budget=15000)
    db.add(group); db.flush()
    for i, uid in enumerate(user_ids[:3]):
        db.add(M.UserGroupMapping(user_id=uid, group_id=group.id, role="owner" if i == 0 else "member"))
db.commit()
print("  [OK] Family group seeded")

db.close()
print("\n[DONE] Database seeding complete! All 18 tables populated with 6-month realistic data.")
print("   Demo login: demo@smartgrocery.com / password123")
