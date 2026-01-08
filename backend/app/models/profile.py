from sqlalchemy import Column, String, Text, ForeignKey,DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID
import uuid
from app.models.abstract_base import AbstractBaseModel
from sqlalchemy.sql import func

class Profile(AbstractBaseModel):
    __tablename__ = "profiles"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), unique=True)
    username = Column(String, unique=True, index=True)
    headline = Column(String)
    bio = Column(Text)
    skills = Column(Text)
    goals = Column(Text)
    experience = Column(Text)
    location = Column(String)
    profile_picture = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    user = relationship("User", backref="profile")
