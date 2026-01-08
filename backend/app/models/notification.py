import uuid
from sqlalchemy import Column, String, Boolean, Text, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.models.users import User  # import your User model
from app.models.message import MessageThread  # import your MessageThread model
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    
    # The user who receives the notification
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    user = relationship("User", foreign_keys=[user_id], backref="notifications")

    # The actor who triggered the notification
    actor_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    actor = relationship("User", foreign_keys=[actor_id], backref="actor_notifications")

    verb = Column(String(255), nullable=False)
    target = Column(Text, nullable=True)
    
    # Optional related message thread
    thread_id = Column(UUID(as_uuid=True), ForeignKey("message_threads.id"), nullable=True)
    thread = relationship("MessageThread", foreign_keys=[thread_id], backref="notifications")
    
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    def __repr__(self):
        return f"<Notification actor={self.actor_id} verb='{self.verb}' user={self.user_id}>"
