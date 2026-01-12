from dotenv import load_dotenv
import os
import paypalrestsdk
load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_API_KEY")
JWT_SECRET = os.getenv("JWT_SECRET")
JWT_ALGORITHM = "HS256"
GOOGLE_CLIENT_ID = "529327569400-31j3datmjq738pgcejbt9el3r8mpaj3l.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET = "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"
GOOGLE_REDIRECT_URI = "http://localhost:5173/auth/google/callback"

paypalrestsdk.configure({
    "mode": os.getenv("PAYPAL_MODE"),  # sandbox or live
    "client_id": os.getenv("PAYPAL_CLIENT_ID"),
    "client_secret": os.getenv("PAYPAL_CLIENT_SECRET")
})

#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