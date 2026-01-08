from sqlalchemy import Column, String, Boolean, DateTime, Enum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
import uuid
import enum
from app.models.abstract_base import AbstractBaseModel



class UserRole(str, enum.Enum):
    CLIENT = "client"
    DEVELOPER = "developer"

# Membership plan enum
class MembershipPlan(str, enum.Enum):
    FREE = "free"
    PLUS = "plus"
    PRO = "pro"

class User(AbstractBaseModel):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=True)
    role = Column(Enum(UserRole), nullable=False, default=UserRole.DEVELOPER)
    membership_plan = Column(Enum(MembershipPlan), nullable=False, default=MembershipPlan.FREE)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    def daily_connection_limit(self) -> int | None:
        """Return the daily connection limit based on membership plan."""
        limits = {
            MembershipPlan.FREE: 2,
            MembershipPlan.PLUS: 5,
            MembershipPlan.PRO: None,  # None means unlimited
        }
        return limits[self.membership_plan]

    def __repr__(self):
        return f"<User email={self.email} role={self.role} plan={self.membership_plan}>"