# app/models/subscription.py
from sqlalchemy import Column, Boolean, DateTime, String, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
import uuid
from app.models.abstract_base import AbstractBaseModel

class Subscription(AbstractBaseModel):
    __tablename__ = "subscriptions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    
    # Use the same enum values as in User.membership_plan
    plan = Column(String, nullable=False)  # "free", "plus", "pro"

    is_active = Column(Boolean, default=True)
    started_at = Column(DateTime(timezone=True), server_default=func.now())
