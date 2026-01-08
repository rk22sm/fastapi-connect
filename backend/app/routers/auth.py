# app/routers/auth.py
from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from passlib.context import CryptContext

from app.models.users import User, UserRole
import jwt
from uuid import UUID

from app.dependencies import get_db
from app.models.users import User
from app.schemas.chat import UserCreate, UserResponse
import hashlib
import bcrypt
from fastapi.responses import RedirectResponse
from authlib.integrations.starlette_client import OAuth
from app.core.oauth import oauth
import os
# ----------------------------
# CONFIG
# ----------------------------
SECRET_KEY = "your-secret-key"  # CHANGE THIS in production
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 1 day

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
router = APIRouter(prefix="/auth", tags=["Auth"])

# ----------------------------
# Helper functions
# ----------------------------
_BCRYPT_ROUNDS = 12


def _sha256_hexdigest_bytes(password: str) -> bytes:
    return hashlib.sha256(password.encode()).hexdigest().encode()


def get_password_hash(password: str) -> str:
    """Hash password using bcrypt of SHA256-hexdigest(password).

    Returns a standard bcrypt hash string (e.g., "$2b$12$...").
    """
    prehashed = _sha256_hexdigest_bytes(password)
    salt = bcrypt.gensalt(rounds=_BCRYPT_ROUNDS)
    hashed = bcrypt.hashpw(prehashed, salt)

    return hashed.decode()


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify password against stored hash.

    Tries legacy prehashed mode first (sha256-hexdigest -> bcrypt). If that fails, it
    falls back to checking plain bcrypt (no pre-hash). Any ValueError from bcrypt
    (e.g., due to >72 byte inputs in plain mode) is treated as a failed check.
    """
    hp_bytes = hashed_password.encode()

def create_access_token(data: dict, expires_delta: timedelta | None = None):
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def authenticate_user(db: Session, email: str, password: str):
    user = db.query(User).filter(User.email == email).first()
    if not user or not user.hashed_password:
        return False
    if not verify_password(password, user.hashed_password):
        return False
    return user

# ----------------------------
# REGISTER
# ----------------------------
@router.post("/register", response_model=UserResponse)
def register(user_data: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == user_data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
   
    hashed_password = get_password_hash(user_data.password)
    user = User(
        email=user_data.email,
        hashed_password=hashed_password,
        role=user_data.role,
        membership_plan=user_data.membership_plan
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

# ----------------------------
# LOGIN
# ----------------------------
@router.post("/login")
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = create_access_token({"sub": str(user.id)})
    return {"access_token": access_token, "token_type": "bearer"}


oauth = OAuth()
oauth.register(
    name="google",
    client_id=os.getenv("GOOGLE_CLIENT_ID"),
    client_secret=os.getenv("GOOGLE_CLIENT_SECRET"),
    access_token_url="https://oauth2.googleapis.com/token",
    access_token_params=None,
    authorize_url="https://accounts.google.com/o/oauth2/auth",
    authorize_params=None,
    api_base_url="https://www.googleapis.com/oauth2/v1/",
    client_kwargs={"scope": "openid email profile"},
)

# ----------------------------
# Redirect to Google login
# ----------------------------

@router.get("/google/login")
async def google_login(request: Request):
    redirect_uri = os.getenv('GOOGLE_REDIRECT_URI')
    return await oauth.google.authorize_redirect(request, redirect_uri)

@router.get("/google/login/callback/")
async def google_callback(request: Request, db: Session = Depends(get_db)):
    # Pass request here too
    token = await oauth.google.authorize_access_token(request)
    resp = await oauth.google.get("userinfo", token=token)
    user_info = resp.json()
    email = user_info["email"]

    # Create or get user
    user = get_or_create_google_user(db, email, role="developer")
    
    access_token = create_access_token(str(user.id))
    return RedirectResponse(f"http://localhost:3000/login/success?token={access_token}")

def get_or_create_google_user(db: Session, email: str, role: str = UserRole.DEVELOPER) -> User:
    # Look for the user first
    user = db.query(User).filter(User.email == email).first()
    
    if not user:
        # User does not exist, create a new one
        user = User(
            email=email,
            hashed_password=None,  # no password for OAuth users
            role=role
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    
    return user
