from app.db.supabase import create_supabase_client
from fastapi import HTTPException, Request,status
supabase = create_supabase_client()

async def get_current_user():
    user = supabase.auth.get_user()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user