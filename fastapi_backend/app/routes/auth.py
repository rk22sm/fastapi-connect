from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from ..database import supabase
from jose import jwt
from ..config import JWT_SECRET
from app.models.user import UserCreate, LoginRequest
import bcrypt
import jwt
import requests
import os
from datetime import datetime, timedelta
from app.config import GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI
from app.utils.jwt_handler import create_access_token

router = APIRouter(prefix="/auth")



@router.post("/register")
def signup(data: UserCreate):
    # create auth user
   

    response = supabase.auth.sign_up({
        "email": data.email,
        "password": data.password,
        "username":data.username,
        "role":data.role,
        "membership_plan":data.membership_plan
    })

    if response.user is None:
        raise HTTPException(400, "Signup failed")

    # insert into users table
    user = response.user
    supabase.table("users").insert({
        "id": user.id,
        "email": data.email,
        "username": data.username,
        "role": data.role,
        "membership_plan": "free"
    }).execute()

    return {"message": "Signup successful"}

@router.post("/login")
def login(data: LoginRequest):
    response = supabase.auth.sign_in_with_password({
        "email": data.email,
        "password": data.password
    })

    if response.session is None:
        raise HTTPException(400, "Invalid credentials")

    token = jwt.encode({"sub": response.user.id}, JWT_SECRET)

    return {
        "access_token": token,
        "user": {
            "id": response.user.id,
            "email": response.user.email
        }
    }




JWT_SECRET = os.getenv("JWT_SECRET")

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode()

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode("utf-8"), hashed.encode())

def create_access_token(user_id: str, expires_minutes: int = 60):
    payload = {
        "sub": str(user_id),
        "exp": datetime.utcnow() + timedelta(minutes=expires_minutes)
    }
    token = jwt.encode(payload, JWT_SECRET, algorithm="HS256")
    return token

def decode_access_token(token: str):
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        return payload
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None



@router.get("/google/login")
def google_login():
    google_url = (
        "https://accounts.google.com/o/oauth2/v2/auth"
        f"?client_id={GOOGLE_CLIENT_ID}"
        "&response_type=code"
        f"&redirect_uri={GOOGLE_REDIRECT_URI}"
        "&scope=email profile"
    )
    return {"auth_url": google_url}

@router.get("/google/callback")
def google_callback(code: str):

    # Exchange code → token
    token_url = "https://oauth2.googleapis.com/token"
    data = {
        "client_id": GOOGLE_CLIENT_ID,
        "client_secret": GOOGLE_CLIENT_SECRET,
        "code": code,
        "grant_type": "authorization_code",
        "redirect_uri": GOOGLE_REDIRECT_URI,
    }

    token_res = requests.post(token_url, data=data).json()

    if "access_token" not in token_res:
        raise HTTPException(status_code=400, detail="Google auth failed")

    access_token = token_res["access_token"]

    # Fetch profile
    user_info = requests.get(
        "https://www.googleapis.com/oauth2/v3/userinfo",
        headers={"Authorization": f"Bearer {access_token}"},
    ).json()
    # Save or create user in Supabase DB
    email = user_info.get("email")
    name = user_info.get("name")
    user_id = user_info.get("sub")

    existing = supabase.table("users").select("*").eq("id", user_id).execute()

    if not existing.data:
        supabase.table("users").insert({
            "id": user_id,
            "email": email,
            "username": name,
        }).execute()

    # Create JWT for frontend
    jwt_token = create_access_token({"sub": user_id, "email": email})
    print(JWT_SECRET)
    return {
        "token": jwt_token,
        "user": {
            "id": user_id,
            "email": email,
            "name": name,
        }
    }