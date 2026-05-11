from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.models import User, UserProfile
from schemas.schemas import ProfileUpdate, ProfileOut
from auth import get_current_user

router = APIRouter(prefix="/users", tags=["Users"])

@router.get("/profile")
def get_profile(user=Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(UserProfile).filter(UserProfile.user_id == user.id).first()
    return {
        "id": user.id, "email": user.email, "username": user.username,
        "role": user.role, "created_at": user.created_at.isoformat(),
        "profile": {
            "full_name": profile.full_name if profile else None,
            "phone": profile.phone if profile else None,
            "address": profile.address if profile else None,
            "city": profile.city if profile else None,
            "state": profile.state if profile else None,
            "pincode": profile.pincode if profile else None,
            "monthly_budget": profile.monthly_budget if profile else 5000,
            "dietary_preference": profile.dietary_preference if profile else "none",
            "household_size": profile.household_size if profile else 1,
            "shopping_frequency": profile.shopping_frequency if profile else "weekly",
            "ai_sensitivity": profile.ai_sensitivity if profile else 0.7,
        } if profile else {}
    }

@router.put("/profile")
def update_profile(payload: ProfileUpdate, user=Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(UserProfile).filter(UserProfile.user_id == user.id).first()
    if not profile:
        profile = UserProfile(user_id=user.id)
        db.add(profile)
    for field, value in payload.dict(exclude_none=True).items():
        setattr(profile, field, value)
    db.commit()
    return {"message": "Profile updated successfully"}
