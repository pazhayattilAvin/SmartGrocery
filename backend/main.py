from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base, SessionLocal
import models.models  # ensure all models are registered

import routers.auth as auth_router
import routers.users as users_router
import routers.products as products_router
import routers.inventory as inventory_router
import routers.orders as orders_router
import routers.ai_engine as ai_router
import routers.budget as budget_router
import routers.waste as waste_router
import routers.recipes as recipes_router
import routers.notifications as notif_router
import routers.family as family_router
import routers.ocr as ocr_router

app = FastAPI(
    title="AI Smart Grocery System",
    description="Production-grade AI-driven grocery management platform",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

# ── CORS ──────────────────────────────────────────────────────────────────────
# Must be added BEFORE any routers.
# allow_credentials=True + explicit origins (wildcard won't work with credentials)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
        "http://0.0.0.0:5173",
    ],
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1|0\.0\.0\.0):\d+",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# ── DB setup ──────────────────────────────────────────────────────────────────
Base.metadata.create_all(bind=engine)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(auth_router.router,     prefix="/api")
app.include_router(users_router.router,    prefix="/api")
app.include_router(products_router.router, prefix="/api")
app.include_router(inventory_router.router,prefix="/api")
app.include_router(orders_router.router,   prefix="/api")
app.include_router(ai_router.router,       prefix="/api")
app.include_router(budget_router.router,   prefix="/api")
app.include_router(waste_router.router,    prefix="/api")
app.include_router(recipes_router.router,  prefix="/api")
app.include_router(notif_router.router,    prefix="/api")
app.include_router(family_router.router,   prefix="/api")
app.include_router(ocr_router.router,      prefix="/api")

# ── Health check endpoints ────────────────────────────────────────────────────
@app.get("/")
def root():
    return {
        "message": "AI Smart Grocery System API v1.0",
        "status": "running",
        "docs": "/api/docs",
    }

@app.get("/health")
def health():
    """Check DB connectivity + app health."""
    try:
        db = SessionLocal()
        db.execute(__import__("sqlalchemy").text("SELECT 1"))
        db.close()
        db_status = "connected"
    except Exception as e:
        db_status = f"error: {str(e)}"
    return {"status": "healthy", "database": db_status}
