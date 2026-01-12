# create_tables.py

from backend.app.database import Base, engine

# IMPORT ALL MODELS HERE
from app.models.users import User
from app.models.profile import Profile
from app.models.subscription import Subscription
from app.models.connection import Connection

def create_tables():
    print("Creating tables...")
    Base.metadata.create_all(bind=engine)
    print("✓ Tables created successfully!")

if __name__ == "__main__":
    create_tables()
