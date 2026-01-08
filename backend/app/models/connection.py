import uuid
import enum
from sqlalchemy import (
    Column,
    String,
    DateTime,
    Enum,
    ForeignKey,
    UniqueConstraint
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.models.users import User  # import your User model
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class ConnectionStatus(str, enum.Enum):
    PENDING = "pending"
    ACCEPTED = "accepted"
    DECLINED = "declined"

class Connection(Base):
    __tablename__ = "connections"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    from_user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    from_user = relationship("User", foreign_keys=[from_user_id], backref="sent_connections")

    to_user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    to_user = relationship("User", foreign_keys=[to_user_id], backref="received_connections")

    status = Column(Enum(ConnectionStatus), default=ConnectionStatus.PENDING, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Unique constraint for (from_user, to_user)
    __table_args__ = (
        UniqueConstraint('from_user_id', 'to_user_id', name='uq_from_to_connection'),
    )

    def __repr__(self):
        return f"<Connection from={self.from_user_id} to={self.to_user_id} status={self.status}>"
