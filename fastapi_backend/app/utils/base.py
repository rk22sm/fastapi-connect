from datetime import datetime, timedelta
from app.database import supabase


from datetime import datetime


def get_daily_connection_limit(membership_plan: str):
    if membership_plan == "free":
        return 2
    elif membership_plan == "plus":
        return 5
    elif membership_plan == "pro":
        return float("inf")
    return 0

from datetime import datetime

def get_daily_connection_stats(current_user):
    """
    Returns (limit, remaining) based on membership plan.
    Counts connections sent today (from_user = current_user).
    """
    plan = current_user.get("membership_plan", "free")
    limit = get_daily_connection_limit(plan)

    today = datetime.utcnow().date()

    # Count connections sent today
    connections_today = supabase.table("connections")\
        .select("*", count="exact")\
        .eq("from_user", current_user["id"])\
        .gte("created_at", str(today))\
        .execute()

    sent_today = connections_today.count or 0
    remaining = max(limit - sent_today, 0)

    return limit, remaining



def get_membership_plan(current_user):
    """
    Returns the membership plan name for the current user.
    """
    # Assuming your users table has a 'membership_plan' field
    return current_user.get("membership_plan", "free")

def get_active_connections(current_user):
    """
    Returns list of user profiles that are already connected with current_user (status='accepted').
    Works with 'from_user' and 'to_user'.
    """
    # Fetch all accepted connections where current user is from_user or to_user
    connections_res = supabase.table("connections")\
        .select("*")\
        .eq("status", "accepted")\
        .or_(f"from_user.eq.{current_user['id']},to_user.eq.{current_user['id']}")\
        .execute()

    connections = connections_res.data or []

    # Get the other user's IDs
    other_user_ids = [
        conn["to_user"] if conn["from_user"] == current_user["id"] else conn["from_user"]
        for conn in connections
    ]

    if not other_user_ids:
        return []

    # Fetch profiles of connected users
    profiles_res = supabase.table("profiles").select("*").in_("user_id", other_user_ids).execute()
    profiles = profiles_res.data or []

    # Fetch basic user info
    users_res = supabase.table("users").select("*").in_("id", other_user_ids).execute()
    users = users_res.data or []

    # Merge user info + profile
    profile_map = {p["user_id"]: p for p in profiles}
    active_connections = []
    for u in users:
        p = profile_map.get(u["id"], {})
        active_connections.append({
            "id": u["id"],
            "username": u["username"],
            "role": u["role"],
            "profile": {
                "headline": p.get("headline"),
                "location": p.get("location"),
                "skills": p.get("skills"),
                "username": p.get("username"),
                "bio": p.get("bio"),
                "experience": p.get("experience"),
                "goals": p.get("goals"),
                "profile_picture": p.get("profile_picture"),
            }
        })

    return active_connections
