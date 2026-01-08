import uuid
from sqlalchemy import (
    Column,
    String,
    Text,
    Boolean,
    DateTime,
    ForeignKey,
    UniqueConstraint
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from sqlalchemy.ext.declarative import declarative_base
from app.models.users import User  # import your User model

Base = declarative_base()

# ----------------------------
# MessageThread model
# ----------------------------
class MessageThread(Base):
    __tablename__ = "message_threads"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    user1_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    user1 = relationship("User", foreign_keys=[user1_id], backref="thread_user1")

    user2_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    user2 = relationship("User", foreign_keys=[user2_id], backref="thread_user2")

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Unique constraint for user1 & user2
    __table_args__ = (
        UniqueConstraint("user1_id", "user2_id", name="uq_user1_user2_thread"),
    )
    
    def __repr__(self):
        return f"<Thread: {self.user1_id} & {self.user2_id}>"

# ----------------------------
# Message model
# ----------------------------
class Message(Base):
    __tablename__ = "messages"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    thread_id = Column(UUID(as_uuid=True), ForeignKey("message_threads.id"), nullable=False)
    thread = relationship("MessageThread", backref="messages")

    sender_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    sender = relationship("User", backref="sent_messages")

    content = Column(Text, nullable=False)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    is_read = Column(Boolean, default=False)

    def __repr__(self):
        return f"<Message {self.id} thread={self.thread_id} sender={self.sender_id}>"
