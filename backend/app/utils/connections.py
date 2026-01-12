from datetime import datetime, timezone
from sqlalchemy import func
from app.models.connection import Connection
from app.models.users import User
from sqlalchemy.orm import Session

def get_daily_connection_stats(user: User, db: Session):
    """
    Return (limit, remaining) for today based on the user's daily connection limit.
    `limit` is None if unlimited (e.g., Pro users).
    """
    limit = user.daily_connection_limit()  # returns None for unlimited

    if limit is None:
        return None, None

    today = datetime.now(timezone.utc).date()

    used = db.query(Connection).filter(
        Connection.from_user_id == user.id,
        func.date(Connection.created_at) == today
    ).count()

    remaining = max(limit - used, 0)

    return limit, remaining
