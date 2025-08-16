from fastapi import Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db import get_db
from app.models.user import User
from app.models.client import Client
from app.core.security import get_current_user

def get_current_client(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Client:
    c = db.query(Client).filter(Client.user_id == current_user.id).first()
    if not c:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Client profile not found")
    return c
