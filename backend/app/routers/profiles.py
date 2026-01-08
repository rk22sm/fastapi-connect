from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.dependencies import get_db, get_current_user
from app.models.profile import Profile
from app.schemas.chat import ProfileCreate, ProfileUpdate, ProfileResponse, ProfilePublicResponse
from sqlalchemy.sql import func
from sqlalchemy import or_
from typing import List

router = APIRouter(prefix="/profile", tags=["Profile"])

# Get own profile (internal)
@router.get("/me", response_model=ProfileResponse)
def read_profile(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile

# Update or create profile
@router.post("/", response_model=ProfileResponse)
def upsert_profile(profile_data: ProfileCreate | ProfileUpdate, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    if profile:
        for field, value in profile_data.dict(exclude_unset=True).items():
            setattr(profile, field, value)
    else:
        profile = Profile(user_id=current_user.id, **profile_data.dict())
        db.add(profile)
    db.commit()
    db.refresh(profile)
    return profile

# Get public profile (for other users)
@router.get("/{username}", response_model=ProfilePublicResponse)
def get_public_profile(username: str, db: Session = Depends(get_db)):
    profile = db.query(Profile).filter(Profile.username == username).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile


@router.get("/discover", response_model=List[ProfilePublicResponse])
def discover_profiles(
    q: str = Query(None, description="Search by name, skills, or location"),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    """
    Search profiles by username, skills, or location.
    Exclude current user from results.
    """
    query = db.query(Profile).filter(Profile.user_id != current_user.id)

    if q:
        # Case-insensitive search on username, skills, or location
        search = f"%{q}%"
        query = query.filter(
            or_(
                func.lower(Profile.username).ilike(func.lower(search)),
                func.lower(Profile.skills).ilike(func.lower(search)),
                func.lower(Profile.location).ilike(func.lower(search))
            )
        )

    results = query.order_by(Profile.username.asc()).all()
    return results
