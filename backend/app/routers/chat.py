from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Dict
from app.dependencies import get_db, get_current_user
from app.models.message import Message, MessageThread
from app.models.notification import Notification
from app.schemas.chat import MessageResponse
from uuid import UUID

router = APIRouter(prefix="/chat", tags=["Chat"])

# ----------------------------
# Active connections tracker
# ----------------------------
class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[UUID, List[WebSocket]] = {}  # thread_id -> websockets

    async def connect(self, thread_id: UUID, websocket: WebSocket):
        await websocket.accept()
        if thread_id not in self.active_connections:
            self.active_connections[thread_id] = []
        self.active_connections[thread_id].append(websocket)

    def disconnect(self, thread_id: UUID, websocket: WebSocket):
        if thread_id in self.active_connections:
            self.active_connections[thread_id].remove(websocket)
            if not self.active_connections[thread_id]:
                del self.active_connections[thread_id]

    async def broadcast(self, thread_id: UUID, message: dict):
        if thread_id in self.active_connections:
            for connection in self.active_connections[thread_id]:
                await connection.send_json(message)

manager = ConnectionManager()

# ----------------------------
# WebSocket endpoint
# ----------------------------
@router.websocket("/ws/{thread_id}")
async def websocket_endpoint(websocket: WebSocket, thread_id: UUID, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    await manager.connect(thread_id, websocket)
    try:
        while True:
            data = await websocket.receive_json()
            content = data.get("content")
            if not content:
                continue

            # 1️⃣ Save message in DB
            message = Message(thread_id=thread_id, sender_id=current_user.id, content=content)
            db.add(message)
            db.commit()
            db.refresh(message)

            # 2️⃣ Broadcast message to thread participants
            message_data = {
                "type": "new_message",
                "message": {
                    "id": str(message.id),
                    "thread_id": str(message.thread_id),
                    "sender_id": str(message.sender_id),
                    "content": message.content,
                    "timestamp": str(message.timestamp)
                }
            }
            await manager.broadcast(thread_id, message_data)

            # 3️⃣ Create notifications for other users
            thread = db.query(MessageThread).filter(MessageThread.id == thread_id).first()
            other_user_id = thread.user1_id if thread.user2_id == current_user.id else thread.user2_id
            notification = Notification(
                user_id=other_user_id,
                message_id=message.id,
                content=f"New message from {current_user.id}"
            )
            db.add(notification)
            db.commit()

    except WebSocketDisconnect:
        manager.disconnect(thread_id, websocket)


# const threadId = "THREAD_UUID";
# const ws = new WebSocket(`ws://localhost:8000/chat/ws/${threadId}`);

# ws.onopen = () => console.log("Connected to thread");
# ws.onmessage = (event) => {
#     const data = JSON.parse(event.data);
#     if (data.type === "new_message") {
#         console.log("New message:", data.message);
#     }
# };

# function sendMessage(text) {
#     ws.send(JSON.stringify({ content: text }));
# }
