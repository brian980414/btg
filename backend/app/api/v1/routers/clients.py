from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.api.deps import get_db
from app.models.client import Client as ClientModel
from app.schemas.clients import Client, ClientCreate, ClientUpdate

router = APIRouter(prefix="/clients", tags=["clients"])

@router.post("", response_model=Client, status_code=status.HTTP_201_CREATED)
def create_client(payload: ClientCreate, db: Session = Depends(get_db)):
    obj = ClientModel(**payload.model_dump(exclude_unset=True))
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@router.get("", response_model=List[Client])
def list_clients(db: Session = Depends(get_db), skip: int = 0, limit: int = 100):
    return db.query(ClientModel).offset(skip).limit(limit).all()

@router.get("/id/{client_id}", response_model=Client)
def get_client(client_id: int, db: Session = Depends(get_db)):
    obj = db.get(ClientModel, client_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Client not found")
    return obj

@router.put("/{client_id}", response_model=Client)
def update_client(client_id: int, payload: ClientUpdate, db: Session = Depends(get_db)):
    obj = db.get(ClientModel, client_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Client not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(obj, k, v)
    db.commit()
    db.refresh(obj)
    return obj

@router.delete("/{client_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_client(client_id: int, db: Session = Depends(get_db)):
    obj = db.get(ClientModel, client_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Client not found")
    db.delete(obj)
    db.commit()
    return None

from app.core.security import decode_token
from fastapi.security import OAuth2PasswordBearer
from app.core.config import get_settings
from jose import JWTError
from app.models.user import User

settings = get_settings()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_PREFIX}/auth/login")

@router.get("/me")
def get_current_client_info(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
):
    try:
        payload = decode_token(token)
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        email = payload.get("sub")
    except JWTError:
        raise HTTPException(status_code=401, detail="Could not validate credentials")

    user = db.query(User).filter(User.email == email).first()
    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="Inactive or not found user")

    client = db.query(ClientModel).filter(ClientModel.user_id == user.id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    return {
        "id": client.id,
        "name": client.name,
        "last_name": client.last_name,
        "city": client.city,
        "current_balance": client.current_balance,
        "email": user.email,
        "phone_number": user.phone_number,
        "notification_type": user.notification_type,
    }