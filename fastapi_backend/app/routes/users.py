from fastapi import APIRouter, Depends, HTTPException, Path
from app.models.profile import ProfileBase, ProfileResponse
from app.database import supabase
from app.routes.auth import decode_access_token
from fastapi.security import OAuth2PasswordBearer
from fastapi import Query
from app.utils.base import get_daily_connection_stats,get_daily_connection_limit,get_active_connections,get_membership_plan
from app.utils.supabase_safe import safe_supabase_query
from app.routes.connections import get_connection_info

router = APIRouter(prefix="/users", tags=["users"])
import time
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

def chunk_list(lst, n):
    """Chunk a list into pieces of size n"""
    for i in range(0, len(lst), n):
        yield lst[i:i + n]

@router.get("/discover")
def discover_users(
    search: str = Query(default=""),
    current_user=Depends(get_current_user)
):
    opposite_role = "developer" if current_user["role"] == "client" else "client"

    # --- Fetch users with opposite role ---
    users_resp = supabase.table("users").select("*").eq("role", opposite_role).execute()
    user_list = users_resp.data or []
    if not user_list:
        return {"users": [], "remaining": 0, "limit": 0, "membershipPlan": None, "activeConnections": []}

    user_ids = [u["id"] for u in user_list]
    print(user_ids)
    # --- Fetch profiles ---
    all_profiles = []
    for chunk in chunk_list(user_ids, 50):
        for _ in range(3):
            try:
                profiles_resp = supabase.table("profiles").select("*").in_("user_id", chunk).execute()
                all_profiles.extend(profiles_resp.data or [])
                break
            except Exception:
                time.sleep(1)
        else:
            raise Exception("Failed to fetch profiles from Supabase")
    profile_map = {p["user_id"]: p for p in all_profiles}

    # --- Fetch connections of current user ---
    connections_resp = supabase.table("connections") \
        .select("*") \
        .or_(f"from_user.eq.{current_user['id']},to_user.eq.{current_user['id']}") \
        .execute()
    connections = connections_resp.data or []
    connection_map = {}
    for c in connections:
        other_user_id = c["to_user"] if c["from_user"] == current_user["id"] else c["from_user"]
        connection_map[other_user_id] = c["status"]

    # --- Fetch active connections ---
    active_connections = get_active_connections(current_user)

    # --- Get daily stats and membership plan ---
    limit, remaining = get_daily_connection_stats(current_user)
    membership_plan = get_membership_plan(current_user)

    # --- Build final results ---
    final_results = []
    for user in user_list:
        profile = profile_map.get(user["id"])
        if not profile:
            continue
        print(final_results)
        # existing_status = connection_map.get(user["id"], "none")
        id,status,direction = get_connection_info(current_user["id"], user["id"])
        record = {
            "users": {
                "id": user["id"],
                "username": user["username"],
                "role": user["role"],
            },
            "profile": {
                "headline": profile.get("headline"),
                "location": profile.get("location"),
                "skills": profile.get("skills"),
                "username": profile.get("username"),
                "bio": profile.get("bio"),
                "experience": profile.get("experience"),
                "goals": profile.get("goals"),
                "profile_picture": profile.get("profile_picture"),
            },
            "existing_connection": {
                "id": id,
                "direction": direction,
                "status": status}
        }

        # --- Search filter ---
        search_text = (
            user.get("username").lower() +
            (profile.get("headline") or "").lower() +
            (profile.get("skills") or "").lower() +
            (profile.get("location") or "").lower()
        )

        if search.lower() in search_text:
            final_results.append(record)

    return {
        "users": final_results,
        "remaining": remaining,
        "limit": limit,
        "membershipPlan": membership_plan,
        "activeConnections": active_connections
    }




@router.get("/{user_id}")
def get_profile(user_id: str, current_user=Depends(get_current_user)):

    # If user_id = "me", then use the current logged-in user
    if user_id == "me":
        user_id = current_user["id"]

    # Fetch user profile
    result = (
        supabase.table("profiles")
        .select("*")
        .eq("user_id", user_id)
        .maybe_single()
        .execute()
    )

    profile = result.data if result else None

    # Auto-create profile ONLY when requesting my own
    if not profile and user_id == current_user["id"]:
        new_profile = {
            "user_id": user_id,
            "username": current_user["email"].split("@")[0],
            "headline": "",
            "bio": "",
            "skills": "",
            "goals": "",
            "profile_picture": "",
            "experience": "",
            "location": ""
        }
        inserted = supabase.table("profiles").insert(new_profile).execute()
        profile = inserted.data[0]

    # If no profile for others → return 404
    if not profile:
        raise HTTPException(404, "Profile not found")

    return {
        "user": current_user,   # The person who is logged in
        "profile": profile,
        "active_connections": 0, 
        "remaining": 2, 
        "limit": 2,
    }



@router.post("/me")
def update_or_create_profile(profile_data: ProfileBase, current_user=Depends(get_current_user)):
    user_id = current_user["id"]

    # check existing
    result = supabase.table("profiles").select("*").eq("user_id", user_id).maybe_single().execute()

    profile = result.data if result else None

    if profile:
        # update
        updated = supabase.table("profiles").update(profile_data.dict()).eq("user_id", user_id).execute()
        return updated.data[0] if updated and updated.data else None

    # create
    new_profile = supabase.table("profiles").insert({
        "user_id": user_id,
        **profile_data.dict()
    }).execute()

    return new_profile.data[0] if new_profile and new_profile.data else None


# --- Get any user's profile by ID (for discover or admin) ---
@router.get("/{user_id}", response_model=ProfileResponse)
def get_profile(user_id: str = Path(..., description="User ID to fetch profile for")):
    profile = supabase.table("profiles").select("*").eq("id", user_id).execute()
    if not profile.data:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile.data[0]

# --- Edit profile by current user ---
@router.put("/me", response_model=ProfileResponse)
def edit_profile(profile: ProfileBase, current_user=Depends(get_current_user)):
    data = profile.dict()
    supabase.table("profiles").update(data).eq("id", current_user["id"]).execute()
    return data

# --- Optional: Delete profile (dangerous, only admin) ---
@router.delete("/me")
def delete_profile(current_user=Depends(get_current_user)):
    supabase.table("profiles").delete().eq("id", current_user["id"]).execute()
    # Optionally delete user from users table as well
    supabase.table("users").delete().eq("id", current_user["id"]).execute()
    return {"message": "Profile and user deleted"}