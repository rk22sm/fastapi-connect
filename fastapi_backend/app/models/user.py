from pydantic import BaseModel, EmailStr, Field
from uuid import UUID
from datetime import datetime
from typing import Optional
import enum

# Define Enum for User Roles (same as SQLAlchemy)
class UserRole(str, enum.Enum):
    CLIENT = "client"
    DEVELOPER = "developer"

# Define Enum for Membership Plans (same as SQLAlchemy)
class MembershipPlan(str, enum.Enum):
    FREE = "free"
    PLUS = "plus"
    PRO = "pro"

# Pydantic model for creating/updating a user (Request Model)
class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str 
    role: UserRole = UserRole.DEVELOPER
    membership_plan: MembershipPlan = MembershipPlan.FREE
    is_active: bool = True
    class Config:
        from_attributes = True  # This allows Pydantic to work seamlessly with SQLAlchemy models

# Pydantic model for the response (to serialize User object)
class UserResponse(BaseModel):
    email: EmailStr
    role: UserRole
    membership_plan: MembershipPlan

    class Config:
        from_attributes = True  # This allows Pydantic to work seamlessly with SQLAlchemy models

# Optional: A model for updating user information
class UserUpdate(BaseModel):
    email: Optional[EmailStr]
    hashed_password: Optional[str]
    role: Optional[UserRole]
    membership_plan: Optional[MembershipPlan]
    is_active: Optional[bool]

    class Config:
        from_attributes = True

class LoginRequest(BaseModel):
    email: str
    password: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"



class User(BaseModel):
    id: str
    email: str
    name: str | None = None
    picture: str | None = None

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"