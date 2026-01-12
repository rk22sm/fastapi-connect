from fastapi import APIRouter, Depends, HTTPException
from app.database import supabase
from app.routes.auth import decode_access_token
from fastapi.security import OAuth2PasswordBearer
from datetime import date

router = APIRouter(prefix="/connections", tags=["connections"])
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

def get_current_user(token: str = Depends(oauth2_scheme)):
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    user_id = payload.get("sub")
    user = supabase.table("users").select("*").eq("id", user_id).execute()
    if not user.data:
        raise HTTPException(status_code=404, detail="User not found")
    return user.data[0]

@router.post("/send/{to_user_id}")
def send_connection(to_user_id: str, current_user=Depends(get_current_user)):
    if current_user["id"] == to_user_id:
        raise HTTPException(status_code=400, detail="Cannot connect to yourself")
    
    # Check existing connections today
    today = date.today().isoformat()
    count = supabase.table("connections").select("*").eq("from_user", current_user["id"])\
        .gte("created_at", f"{today}T00:00:00Z").lte("created_at", f"{today}T23:59:59Z").execute()
    
    limit = 2
    if current_user["membership_plan"] == "plus":
        limit = 5
    elif current_user["membership_plan"] == "pro":
        limit = float("inf")
    
    if len(count.data) >= limit:
        raise HTTPException(status_code=400, detail=f"You have reached your daily connection limit ({limit})")

    # Create connection
    supabase.table("connections").insert({
        "from_user": current_user["id"],
        "to_user": to_user_id,
        "status": "pending"
    }).execute()
    
    return {"message": "Connection request sent"}





@router.post("/accept/{connection_id}")
def accept_connection(connection_id: str, current_user=Depends(get_current_user)):
    conn = supabase.table("connections").select("*").eq("id", connection_id).single().execute()

    if not conn.data:
        raise HTTPException(404, "Connection not found")

    if conn.data["to_user"] != current_user["id"]:
        raise HTTPException(403, "You cannot accept this connection")

    supabase.table("connections").update({"status": "accepted"}).eq("id", connection_id).execute()

    return {"message": "Connection accepted"}

@router.post("/decline/{connection_id}")
def decline_connection(connection_id: str, current_user=Depends(get_current_user)):
    conn = supabase.table("connections").select("*").eq("id", connection_id).single().execute()

    if not conn.data:
        raise HTTPException(404, "Connection not found")

    if conn.data["to_user"] != current_user["id"]:
        raise HTTPException(403, "You cannot decline this connection")

    supabase.table("connections").delete().eq("id", connection_id).execute()

    return {"message": "Connection declined"}


def get_connection_info(current_user_id: str, other_user_id: str):
    # Correctly format the OR filter without combining the UUIDs in the wrong way
     conn = supabase.table("connections").select("*").execute()
     if not conn.data:
        return None,None,None
     
    # Iterate through the connections and filter based on user IDs
     for c in conn.data:
        if (c["from_user"] == current_user_id and c["to_user"] == other_user_id) or \
           (c["from_user"] == other_user_id and c["to_user"] == current_user_id):
            
            # Determine the direction
            direction = "sent" if c["from_user"] == current_user_id else "received"
            
            return c["id"], c["status"], direction
    # If no connection is found
     return None,None,None



