# app/routes/messages.py
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from fastapi.security import OAuth2PasswordBearer
from datetime import datetime
from app.database import supabase
from app.routes.auth import decode_access_token

router = APIRouter(prefix="/messages", tags=["messages"])
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


# Pydantic model for sending message
class MessageCreate(BaseModel):
    content: str


# Get current user
def get_current_user(token: str = Depends(oauth2_scheme)):
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    user_id = payload.get("sub")
    user_resp = supabase.table("users").select("*").eq("id", user_id).single().execute()
    if not user_resp.data:
        raise HTTPException(status_code=404, detail="User not found")
    return user_resp.data


# List threads with last message
@router.get("/threads")
def get_threads(current_user: dict = Depends(get_current_user)):
    # Get all threads where user participates
   
    thread_links = supabase.table("thread_participants")\
        .select("thread_id")\
        .eq("user_id", current_user["id"]).execute()

    threads = []
    
    for link in thread_links.data:
        thread_id = link["thread_id"]

        # Last message
        last_msg_resp = supabase.table("messages")\
            .select("*").eq("thread_id", thread_id)\
            .order("timestamp", desc=True).limit(1).execute()
        last_msg = last_msg_resp.data[0] if last_msg_resp.data else None
        if last_msg:
            last_msg = {
                "id": last_msg["id"],
                "content": last_msg["content"],
                "timestamp": last_msg["timestamp"],
                "isMe": last_msg["sender_id"] == current_user["id"]
            }

        # Other participant
        participants_resp = supabase.table("thread_participants")\
            .select("user_id").eq("thread_id", thread_id).neq("user_id", current_user["id"]).execute()
        other_id = participants_resp.data[0]["user_id"] if participants_resp.data else None
        other_user = None
        if other_id:
            other_resp = supabase.table("users").select("*").eq("id", other_id).single().execute()
            other_user = other_resp.data if other_resp.data else None
        threads.append({
            "id": thread_id,
            "other": other_user,
            "lastMessage": last_msg
        })

    # Sort threads by last message timestamp descending
    threads.sort(key=lambda t: t["lastMessage"]["timestamp"] if t["lastMessage"] else "", reverse=True)
    return threads


# Get messages of a thread
@router.get("/{thread_id}")
def get_thread_messages(thread_id: str, current_user: dict = Depends(get_current_user)):
    # Check participation (ensure user is part of the thread)
    participant = supabase.table("thread_participants")\
        .select("*")\
        .eq("thread_id", thread_id)\
        .eq("user_id", current_user["id"])\
        .execute()
    
    if not participant.data:
        raise HTTPException(403, "You are not a participant of this thread")

    # Fetch all messages in the thread, sorted by timestamp (ascending)
    msgs_resp = supabase.table("messages")\
        .select("*")\
        .eq("thread_id", thread_id)\
        .order("timestamp")\
        .execute()

    messages = []
    
    # Loop through all messages and mark which one is from the current user
    for m in msgs_resp.data:
        # Check if the message is from the current user
        is_me = m["sender_id"] == current_user["id"]
        
        messages.append({
            "id": m["id"],
            "content": m["content"],
            "timestamp": m["timestamp"],
            "is_Me": is_me,  # True if the message is from the current user
            "sender_id": m["sender_id"],  # Add sender_id if you want to display it
            "sender_name": get_user_name_by_id(m["sender_id"])  # Assuming you have a function to get username
        })
    
    return {"messages": messages}

# Assuming you have a function to get user by id in your `chat.py` file

def get_user_name_by_id(user_id: str):
    # Query the users table to get the user's data by their ID
    user_resp = supabase.table("users").select("username").eq("id", user_id).single().execute()
    
    # Check if the user data is found
    if user_resp.data:
        return user_resp.data.get("username")
    else:
        # If user is not found, return a default value or None
        return "Unknown User"



# Send a message
@router.post("/{thread_id}/send")
def send_message(thread_id: str, payload: MessageCreate, current_user: dict = Depends(get_current_user)):
    # Check participation
    print("send")
    participant_resp = supabase.table("thread_participants")\
        .select("*").eq("thread_id", thread_id).eq("user_id", current_user["id"]).execute()
    if not participant_resp.data:
        raise HTTPException(status_code=403, detail="You are not a participant of this thread")

    timestamp = datetime.utcnow().isoformat()
    supabase.table("messages").insert({
        "thread_id": thread_id,
        "sender_id": current_user["id"],
        "content": payload.content,
        "timestamp": timestamp
    }).execute()

    # Update thread timestamp for sorting
    supabase.table("threads").update({"updated_at": timestamp}).eq("id", thread_id).execute()

    return {"status": "ok", "message": "Message sent"}
