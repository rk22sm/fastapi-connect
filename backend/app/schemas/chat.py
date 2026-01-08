# app/schemas/chat.py
from datetime import datetime
from uuid import UUID
from pydantic import BaseModel, EmailStr,constr
from enum import Enum
from typing import Optional
# ----------------------------
# User schemas
# ----------------------------
class UserRole(str, Enum):
    CLIENT = "client"
    DEVELOPER = "developer"

class MembershipPlan(str, Enum):
    FREE = "free"
    PLUS = "plus"
    PRO = "pro"

class UserBase(BaseModel):
    email: EmailStr
    role: UserRole
    membership_plan: MembershipPlan

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: constr(max_length=72)
    role: Optional[str] = "developer"       # default role
    membership_plan: Optional[str] = None   # if you have plans
   

class UserResponse(UserBase):
    id: UUID
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

# ----------------------------
# MessageThread schemas
# ----------------------------
class MessageThreadBase(BaseModel):
    user1_id: UUID
    user2_id: UUID

class MessageThreadResponse(MessageThreadBase):
    id: UUID
    created_at: datetime

    class Config:
        from_attributes = True

# ----------------------------
# Message schemas
# ----------------------------
class MessageBase(BaseModel):
    thread_id: UUID
    sender_id: UUID
    content: str

class MessageCreate(MessageBase):
    pass

class MessageResponse(MessageBase):
    id: UUID
    timestamp: datetime
    is_read: bool

    class Config:
        from_attributes = True

# ----------------------------
# Connection schemas
# ----------------------------
class ConnectionStatus(str, Enum):
    PENDING = "pending"
    ACCEPTED = "accepted"
    DECLINED = "declined"

class ConnectionBase(BaseModel):
    from_user_id: UUID
    to_user_id: UUID

class ConnectionResponse(ConnectionBase):
    id: UUID
    status: ConnectionStatus
    created_at: datetime

    class Config:
       from_attributes = True

# ----------------------------
# Notification schemas
# ----------------------------
class NotificationBase(BaseModel):
    user_id: UUID
    actor_id: UUID
    verb: str
    target: str | None = None
    thread_id: UUID | None = None

class NotificationResponse(BaseModel):
    id: UUID
    user_id: UUID
    message_id: UUID
    content: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True

class ProfileBase(BaseModel):
    username: Optional[str] = None
    headline: Optional[str] = None
    bio: Optional[str] = None
    skills: Optional[str] = None
    goals: Optional[str] = None
    experience: Optional[str] = None
    location: Optional[str] = None
    profile_picture: Optional[str] = None

# ----------------------------
# For creating/updating a profile
# ----------------------------
class ProfileCreate(ProfileBase):
    username: str  # username required on creation

class ProfileUpdate(ProfileBase):
    pass  # all fields optional

# ----------------------------
# Response schema (internal / full)
# ----------------------------
class ProfileResponse(ProfileBase):
    id: UUID
    user_id: UUID
    created_at: Optional[str] = None

    class Config:
       from_attributes = True

# ----------------------------
# Public response schema (limited fields)
# ----------------------------
class ProfilePublicResponse(BaseModel):
    username: Optional[str] = None
    headline: Optional[str] = None
    bio: Optional[str] = None
    skills: Optional[str] = None
    goals: Optional[str] = None
    location: Optional[str] = None
    profile_picture: Optional[str] = None

    class Config:
       from_attributes = True
        

class MessageSearchResult(BaseModel):
    thread_id: UUID
    message_id: UUID
    sender_id: UUID
    content: str
    timestamp: datetime

    class Config:
        from_attributes = True