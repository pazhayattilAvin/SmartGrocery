from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from models.models import User, UserProfile
from schemas.schemas import UserCreate, UserLogin, Token, ForgotPasswordReq, ResetPasswordReq
from auth import hash_password, verify_password, create_access_token, get_current_user
from jose import JWTError, jwt
from config import SECRET_KEY, ALGORITHM
from datetime import timedelta

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=Token)
def register(payload: UserCreate, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    if db.query(User).filter(User.username == payload.username).first():
        raise HTTPException(status_code=400, detail="Username already taken")
    user = User(
        email=payload.email,
        username=payload.username,
        hashed_password=hash_password(payload.password),
        is_active=True, is_verified=True
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    profile = UserProfile(
        user_id=user.id,
        full_name=payload.full_name or payload.username,
        monthly_budget=5000.0
    )
    db.add(profile)
    db.commit()
    token = create_access_token({"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer",
            "user": {"id": user.id, "email": user.email, "username": user.username, "role": user.role, "is_admin": getattr(user, 'is_admin', False)}}

@router.post("/login", response_model=Token)
def login(payload: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_access_token({"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer",
            "user": {"id": user.id, "email": user.email, "username": user.username, "role": user.role, "is_admin": getattr(user, 'is_admin', False)}}

@router.post("/admin-login", response_model=Token)
def admin_login(payload: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if user.role != "admin" and not getattr(user, 'is_admin', False):
        raise HTTPException(status_code=403, detail="Not authorized as admin")
        
    token = create_access_token({"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer",
            "user": {"id": user.id, "email": user.email, "username": user.username, "role": user.role, "is_admin": getattr(user, 'is_admin', False)}}

@router.get("/me")
def get_me(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(UserProfile).filter(UserProfile.user_id == user.id).first()
    return {
        "id": user.id, "email": user.email, "username": user.username,
        "role": user.role, "created_at": user.created_at,
        "profile": {
            "full_name": profile.full_name if profile else None,
            "phone": profile.phone if profile else None,
            "city": profile.city if profile else None,
            "monthly_budget": profile.monthly_budget if profile else 5000,
            "household_size": profile.household_size if profile else 1,
            "dietary_preference": profile.dietary_preference if profile else "none",
        }
    }

@router.post("/forgot-password")
def forgot_password(payload: ForgotPasswordReq, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user:
        return {"message": "If that email exists, a reset link has been sent."}
    
    token = create_access_token({"sub": str(user.id), "type": "reset"}, expires_delta=timedelta(minutes=15))
    
    # Simulate sending email
    reset_link = f"http://localhost:5173/reset-password?token={token}"
    print("\n" + "="*50)
    print("PASSWORD RESET LINK (SIMULATED EMAIL):")
    print(reset_link)
    print("="*50 + "\n")
    
    return {"message": "If that email exists, a reset link has been sent.", "token": token} 

@router.post("/reset-password")
def reset_password(payload: ResetPasswordReq, db: Session = Depends(get_db)):
    try:
        token_payload = jwt.decode(payload.token, SECRET_KEY, algorithms=[ALGORITHM])
        if token_payload.get("type") != "reset":
            raise HTTPException(status_code=400, detail="Invalid token type")
        user_id = token_payload.get("sub")
    except JWTError:
        raise HTTPException(status_code=400, detail="Invalid or expired reset token")
        
    user = db.query(User).filter(User.id == int(user_id)).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    user.hashed_password = hash_password(payload.new_password)
    db.commit()
    return {"message": "Password updated successfully"}
