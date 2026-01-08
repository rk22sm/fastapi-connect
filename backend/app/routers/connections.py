from fastapi import APIRouter, Depends, HTTPException,Query
from sqlalchemy.orm import Session
from uuid import UUID
from app.dependencies import get_db, get_current_user
from app.models.connection import Connection, ConnectionStatus
from app.models.users import User
from app.schemas.chat import ConnectionResponse,ProfilePublicResponse
from typing import List
from app.models.profile import Profile
from sqlalchemy import or_
from sqlalchemy.sql import func

router = APIRouter(prefix="/connections", tags=["Connections"])

# Send a connection request
@router.post("/", response_model=ConnectionResponse)
def send_connection(from_user_id: UUID, to_user_id: UUID, db: Session = Depends(get_db)):
    if from_user_id == to_user_id:
        raise HTTPException(status_code=400, detail="Cannot connect to yourself")
    
    existing = db.query(Connection).filter(
        Connection.from_user_id == from_user_id,
        Connection.to_user_id == to_user_id
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Connection already exists")
    
    connection = Connection(
        from_user_id=from_user_id,
        to_user_id=to_user_id,
        status=ConnectionStatus.PENDING
    )
    db.add(connection)
    db.commit()
    db.refresh(connection)
    return connection

# Accept a connection request
@router.post("/accept/{connection_id}", response_model=ConnectionResponse)
def accept_connection(connection_id: UUID, db: Session = Depends(get_db)):
    connection = db.query(Connection).filter(Connection.id == connection_id).first()
    if not connection:
        raise HTTPException(status_code=404, detail="Connection not found")
    connection.status = ConnectionStatus.ACCEPTED
    db.commit()
    db.refresh(connection)
    return connection


@router.get("/accepted_connect", response_model=List[ProfilePublicResponse])
def get_accepted_profiles(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    """
    Get profiles of users who have an accepted connection with the current user.
    """

    # Step 1: Get accepted connections of the current user
    accepted_connections = db.query(Connection).filter(
        ((Connection.from_user_id == current_user.id) | 
         (Connection.to_user_id == current_user.id)),
        Connection.status == "accepted"
    ).all()

    # Step 2: Extract connected user IDs
    connected_user_ids = set()
    for conn in accepted_connections:
        if conn.from_user_id != current_user.id:
            connected_user_ids.add(conn.from_user_id)
        if conn.to_user_id != current_user.id:
            connected_user_ids.add(conn.to_user_id)

    if not connected_user_ids:
        return []

    # Step 3: Get profiles of connected users
    profiles = db.query(Profile).filter(Profile.user_id.in_(connected_user_ids)).order_by(Profile.username.asc()).all()

    return profiles