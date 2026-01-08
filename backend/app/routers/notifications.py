from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from uuid import UUID
from app.dependencies import get_db
from app.models.notification import Notification
from app.schemas.chat import NotificationResponse
from fastapi import HTTPException

router = APIRouter(prefix="/notifications", tags=["Notifications"])

# Get all notifications for a user
@router.get("/{user_id}", response_model=list[NotificationResponse])
def get_notifications(user_id: UUID, db: Session = Depends(get_db)):
    notifications = db.query(Notification).filter(Notification.user_id == user_id).order_by(Notification.created_at.desc()).all()
    return notifications

# Mark a notification as read
@router.post("/read/{notification_id}", response_model=NotificationResponse)
def mark_as_read(notification_id: UUID, db: Session = Depends(get_db)):
    notification = db.query(Notification).filter(Notification.id == notification_id).first()
    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found")
    notification.is_read = True
    db.commit()
    db.refresh(notification)
    return notification
