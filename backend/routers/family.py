from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.models import FamilyGroup, UserGroupMapping, User
from schemas.schemas import FamilyGroupCreate, FamilyGroupOut
from auth import get_current_user
import random, string

router = APIRouter(prefix="/family", tags=["Family & Household"])

def gen_invite_code():
    return "SG-" + "".join(random.choices(string.ascii_uppercase + string.digits, k=6))

@router.post("/create", response_model=dict)
def create_family(payload: FamilyGroupCreate, user=Depends(get_current_user), db: Session = Depends(get_db)):
    group = FamilyGroup(
        name=payload.name, owner_id=user.id,
        invite_code=gen_invite_code(),
        shared_budget=payload.shared_budget or 0
    )
    db.add(group); db.flush()
    mapping = UserGroupMapping(user_id=user.id, group_id=group.id, role="owner")
    db.add(mapping); db.commit(); db.refresh(group)
    return {"id": group.id, "name": group.name, "invite_code": group.invite_code, "role": "owner"}

@router.post("/join/{invite_code}")
def join_family(invite_code: str, user=Depends(get_current_user), db: Session = Depends(get_db)):
    group = db.query(FamilyGroup).filter(FamilyGroup.invite_code == invite_code).first()
    if not group: raise HTTPException(404, "Invalid invite code")
    existing = db.query(UserGroupMapping).filter(
        UserGroupMapping.user_id == user.id, UserGroupMapping.group_id == group.id
    ).first()
    if existing: raise HTTPException(400, "Already a member")
    db.add(UserGroupMapping(user_id=user.id, group_id=group.id, role="member"))
    db.commit()
    return {"message": f"Joined {group.name} successfully"}

@router.get("/my-group")
def my_group(user=Depends(get_current_user), db: Session = Depends(get_db)):
    mapping = db.query(UserGroupMapping).filter(UserGroupMapping.user_id == user.id).first()
    if not mapping: return {"group": None}
    group = db.query(FamilyGroup).filter(FamilyGroup.id == mapping.group_id).first()
    members = db.query(UserGroupMapping).filter(UserGroupMapping.group_id == group.id).all()
    member_list = []
    for m in members:
        u = db.query(User).filter(User.id == m.user_id).first()
        if u:
            member_list.append({"id": u.id, "username": u.username, "email": u.email, "role": m.role})
    return {
        "group": {"id": group.id, "name": group.name, "invite_code": group.invite_code,
                  "shared_budget": group.shared_budget, "max_members": group.max_members},
        "members": member_list,
        "my_role": mapping.role
    }
