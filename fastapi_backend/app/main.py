from fastapi import FastAPI
from app.routes import auth,users,connections,chat,membership

from fastapi.middleware.cors import CORSMiddleware
app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],       # or ["http://localhost:5173"]
    allow_credentials=True,
    allow_methods=["*"],       # <--- IMPORTANT (allows OPTIONS)
    allow_headers=["*"],
)
app.include_router(auth.router)
app.include_router(users.router)         # now includes /me and /discover
app.include_router(connections.router)
app.include_router(chat.router)
app.include_router(membership.router)