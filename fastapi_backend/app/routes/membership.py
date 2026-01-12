import base64
import httpx
from fastapi import APIRouter, HTTPException, Depends
from supabase import create_client, Client
from app.routes.auth import decode_access_token
from fastapi.security import OAuth2PasswordBearer
from app.database import supabase


# -------------------
# PayPal sandbox setup
# -------------------
PAYPAL_CLIENT_ID = "YOUR_SANDBOX_CLIENT_ID"
PAYPAL_SECRET = "YOUR_SANDBOX_SECRET"
PAYPAL_BASE = "https://api-m.sandbox.paypal.com"
# -------------------
# Plan IDs
# -------------------
PLAN_IDS = {
    "free": None,        # Free plan
    "plus": "P-PLUS123", # Replace with your sandbox plan ID
    "pro": "P-PRO123"    # Replace with your sandbox plan ID
}

router = APIRouter(prefix="/membership", tags=["membership"])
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



def get_paypal_token():
    auth = base64.b64encode(f"{PAYPAL_CLIENT_ID}:{PAYPAL_SECRET}".encode()).decode()
    headers = {"Authorization": f"Basic {auth}", "Content-Type": "application/x-www-form-urlencoded"}
    data = {"grant_type": "client_credentials"}
    r = httpx.post(f"{PAYPAL_BASE}/v1/oauth2/token", headers=headers, data=data)
    r.raise_for_status()
    return r.json()["access_token"]

# -------------------
# Subscribe endpoint
# -------------------
@router.post("/subscribe/{plan}")
def subscribe_plan(plan: str, current_user=Depends(get_current_user)):
    if plan not in PLAN_IDS:
        raise HTTPException(status_code=400, detail="Invalid plan")
    print(plan)
    # Free plan: just update Supabase
    if plan == "free":
        supabase.table("users").update({"plan": "free"}).eq("id", current_user["id"]).execute()
        return {"message": "Subscribed to free plan successfully!"}

    # Paid plans: create PayPal subscription
    token = get_paypal_token()
    headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}

    body = {
        "plan_id": PLAN_IDS[plan],
        "subscriber": {
            "name": {
                "given_name": current_user["username"],
                "surname": "User"
            },
            "email_address": current_user["email"]
        },
        "application_context": {
            "brand_name": "ConnectPro",
            "return_url": f"https://yourfrontend.com/membership-success?plan={plan}&user_id={current_user['id']}",
            "cancel_url": f"https://yourfrontend.com/membership-cancel?plan={plan}&user_id={current_user['id']}"
        }
    }

    r = httpx.post(f"{PAYPAL_BASE}/v1/billing/subscriptions", headers=headers, json=body)
    if not r.is_success:
        raise HTTPException(status_code=500, detail=r.text)

    data = r.json()
    approval_url = next(link["href"] for link in data["links"] if link["rel"] == "approve")
    return {"approval_url": approval_url}

# -------------------
# Confirm subscription after PayPal approval
# -------------------
@router.post("/subscription-complete")
def subscription_complete(subscription_id: str, user_id: str, plan: str):
    """
    After user approves subscription on PayPal, call this endpoint
    to verify and update Supabase.
    """
    token = get_paypal_token()
    headers = {"Authorization": f"Bearer {token}"}

    r = httpx.get(f"{PAYPAL_BASE}/v1/billing/subscriptions/{subscription_id}", headers=headers)
    if not r.is_success:
        raise HTTPException(status_code=500, detail=r.text)

    sub = r.json()
    if sub["status"] == "ACTIVE":
        supabase.table("users").update({
            "plan": plan,
            "paypal_subscription_id": subscription_id
        }).eq("id", user_id).execute()
        return {"message": f"Subscription {plan} activated!"}

    return {"message": f"Subscription status: {sub['status']}"}