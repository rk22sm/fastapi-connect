from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, EmailStr
from app.models.users import UserCreate,UserResponse,LoginRequest,LoginResponse
from app.db.supabase import create_supabase_client
import os
from dotenv import load_dotenv
import bcrypt
load_dotenv()
# ----------------------------
# CONFIG
# ----------------------------
# Supabase Client Setup
SUPABASE_URL = os.getenv("SUPABASE_URL")  # Supabase URL from your project settings
SUPABASE_API_KEY = os.getenv("SUPABASE_API_KEY")  # API Key for Supabase
supabase = create_supabase_client()
from datetime import datetime
# FastAPI Router Setup
router = APIRouter(prefix="/auth", tags=["Auth"])


# ----------------------------
# REGISTER
# ----------------------------

def user_exists(email: str):
    user = supabase.from_("users").select("*").eq("email", email).execute()
    return len(user.data) > 0

# Create a new user
@router.post("/register", response_model=UserResponse)
async def register(user_data: UserCreate):
    if user_exists(user_data.email):
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed_password = bcrypt.hashpw(user_data.password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    print(user_data)
    try:
        user = supabase.auth.sign_up({
            "username":user_data.username,
            "email": user_data.email.lower(),  
            "password": hashed_password,
            "role": user_data.role,
            "membership_plan": user_data.membership_plan
        })

        created_user = user.data[0]  

     
        return UserResponse(
            email=created_user["email"],
            role=created_user["role"],
            membership_plan=created_user["membership_plan"],
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating user: {str(e)}")

# ----------------------------
# LOGIN
# ----------------------------
@router.post("/login", response_model=LoginResponse)
async def login(login_data: LoginRequest):
  
    try:
        print(login_data)
        # Correct Supabase login method
        response = supabase.auth.sign_in_with_password({
            "email": login_data.email,
            "password": login_data.password
        })
        print("response")
        # If authentication failed
        if response.get("error"):
            raise HTTPException(status_code=401, detail="Invalid credentials")

        # Extract the access token
        access_token = response["session"]["access_token"]

        return LoginResponse(access_token=access_token)

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error during login: {str(e)}")

# Google Login (OAuth)
# ----------------------------

@router.get("/sign_out")
def sign_out():
  res = supabase.auth.sign_out()
  return "success"