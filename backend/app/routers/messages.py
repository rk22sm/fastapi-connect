# app/routers/messages.py
from sqlalchemy.orm import Session
from uuid import UUID
from typing import List

from app.models.message import Message, MessageThread
from app.schemas.chat import MessageCreate, MessageResponse, MessageThreadResponse


from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_
from app.dependencies import get_db, get_current_user
from app.schemas.chat import MessageSearchResult

router = APIRouter(prefix="/messages", tags=["Messages"])

# ----------------------------
# Create a thread between two users (if not exist)
# ----------------------------
@router.post("/thread", response_model=MessageThreadResponse)
def create_thread(user1_id: UUID, user2_id: UUID, db: Session = Depends(get_db)):
    if user1_id == user2_id:
        raise HTTPException(status_code=400, detail="Cannot create thread with yourself")
    
    # Check if thread exists
    existing = db.query(MessageThread).filter(
        ((MessageThread.user1_id == user1_id) & (MessageThread.user2_id == user2_id)) |
        ((MessageThread.user1_id == user2_id) & (MessageThread.user2_id == user1_id))
    ).first()
    if existing:
        return existing
    
    thread = MessageThread(user1_id=user1_id, user2_id=user2_id)
    db.add(thread)
    db.commit()
    db.refresh(thread)
    return thread

# ----------------------------
# Send a message in a thread
# ----------------------------
@router.post("/", response_model=MessageResponse)
def send_message(message: MessageCreate, db: Session = Depends(get_db)):
    thread = db.query(MessageThread).filter(MessageThread.id == message.thread_id).first()
    if not thread:
        raise HTTPException(status_code=404, detail="Thread not found")
    
    msg = Message(
        thread_id=message.thread_id,
        sender_id=message.sender_id,
        content=message.content
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return msg

# ----------------------------
# Get all messages in a thread
# ----------------------------
@router.get("/thread/{thread_id}", response_model=List[MessageResponse])
def get_messages(thread_id: UUID, db: Session = Depends(get_db)):
    messages = db.query(Message).filter(Message.thread_id == thread_id).order_by(Message.timestamp).all()
    return messages

# ----------------------------
# Mark a message as read
# ----------------------------
@router.post("/read/{message_id}", response_model=MessageResponse)
def mark_as_read(message_id: UUID, db: Session = Depends(get_db)):
    message = db.query(Message).filter(Message.id == message_id).first()
    if not message:
        raise HTTPException(status_code=404, detail="Message not found")
    message.is_read = True
    db.commit()
    db.refresh(message)
    return message
    

@router.get("/search", response_model=list[MessageSearchResult])
def search_messages(
    q: str = Query(..., min_length=1),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    """
    Search messages by content or sender in threads that the user participates in.
    """
    # Get messages where user is part of the thread
    messages = (
        db.query(Message)
        .join(Message.thread)  # joins MessageThread
        .filter(
            or_(
                Message.content.ilike(f"%{q}%"),
                Message.sender_id == current_user.id
            ),
            # Only messages from threads where current_user is participant
            ((Message.thread.has(user1_id=current_user.id)) |
             (Message.thread.has(user2_id=current_user.id)))
        )
        .order_by(Message.timestamp.desc())
        .all()
    )

    if not messages:
        raise HTTPException(status_code=404, detail="No messages found")

    return messages