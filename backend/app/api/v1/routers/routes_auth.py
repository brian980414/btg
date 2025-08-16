from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.schemas.user import ForgotPasswordIn, ResetPasswordIn
from jose import JWTError
from app.core.config import get_settings
from app.core.security import (
    get_password_hash, verify_password,
    create_access_token, create_refresh_token, decode_token,
    create_reset_token, decode_reset_token
)
from app.db import get_db
from app.models.user import User
from app.schemas.user import UserCreate, UserOut, TokenPair, UserUpdate
from ....models.client import Client

router = APIRouter()
settings = get_settings()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_PREFIX}/auth/login")

@router.post("/register", response_model=UserOut, status_code=201)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == user_in.email).first():
        raise HTTPException(400, "Email already registered")

    user = User(
        email=user_in.email,
        full_name=user_in.full_name,
        hashed_password=get_password_hash(user_in.password),
        is_active=True,
        phone_number=user_in.phone_number,
        notification_type=user_in.notification_type
    )
    db.add(user)
    db.flush()  

    first, *rest = (user_in.full_name or "").split(" ", 1)
    client = Client(
        user_id=user.id,
        name=first or user_in.email.split("@")[0],
        last_name=(rest[0] if rest else None),
        city=user_in.city,
        current_balance=user_in.current_balance
    )
    db.add(client)
    db.commit()
    db.refresh(user)
    return user



@router.post("/login", response_model=TokenPair)
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form.username).first()
    if not user or not verify_password(form.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect email or password")
    return TokenPair(
        access_token=create_access_token(user.email),
        refresh_token=create_refresh_token(user.email),
    )

@router.post("/refresh", response_model=TokenPair)
def refresh(refresh_token: str, db: Session = Depends(get_db)):
    try:
        payload = decode_token(refresh_token)
        if payload.get("type") != "refresh":
            raise HTTPException(401, "Invalid token type")
        email = payload.get("sub")
    except JWTError:
        raise HTTPException(401, "Invalid refresh token")

    user = db.query(User).filter(User.email == email).first()
    if not user or not user.is_active:
        raise HTTPException(401, "Inactive or not found user")
    return TokenPair(
        access_token=create_access_token(email),
        refresh_token=create_refresh_token(email),
    )

@router.get("/me", response_model=UserOut)
def me(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    try:
        payload = decode_token(token)
        if payload.get("type") != "access":
            raise HTTPException(401, "Invalid token type")
        email = payload.get("sub")
    except JWTError:
        raise HTTPException(401, "Could not validate credentials")

    user = db.query(User).filter(User.email == email).first()
    if not user or not user.is_active:
        raise HTTPException(401, "Inactive or not found user")
    return user

@router.put("/me", response_model=UserOut)
def update_me(
    payload: UserUpdate,
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
):
    try:
        token_data = decode_token(token)
        if token_data.get("type") != "access":
            raise HTTPException(401, "Invalid token type")
        email = token_data.get("sub")
    except JWTError:
        raise HTTPException(401, "Could not validate credentials")

    user = db.query(User).filter(User.email == email).first()
    if not user or not user.is_active:
        raise HTTPException(401, "Inactive or not found user")

    # Actualizar campos permitidos (NO email)
    user.full_name = payload.full_name
    user.phone_number = payload.phone_number
    user.notification_type = payload.notification_type

    db.commit()
    db.refresh(user)

    return user

@router.post("/forgot-password")
def forgot_password(body: ForgotPasswordIn, db: Session = Depends(get_db)):
    # Respuesta “ciega” para no filtrar si existe o no
    user = db.query(User).filter(User.email == body.email).first()
    if user and user.is_active:
        reset_token = create_reset_token(user.email, minutes=30)
        # DEV: retornamos el token para que pruebes sin enviar email
        # PROD: envía por email un link como:
        # https://tu-frontend/reset-password?token=<reset_token>
        return {"message": "If the email exists, a reset link has been sent.", "reset_token_dev": reset_token}
    return {"message": "If the email exists, a reset link has been sent."}

@router.post("/reset-password")
def reset_password(body: ResetPasswordIn, db: Session = Depends(get_db)):
    try:
        payload = decode_reset_token(body.token)
        email = payload.get("sub")
    except (JWTError, ValueError):
        raise HTTPException(status_code=400, detail="Invalid or expired token")

    user = db.query(User).filter(User.email == email).first()
    if not user or not user.is_active:
        raise HTTPException(status_code=400, detail="Invalid user")

    user.hashed_password = get_password_hash(body.new_password)
    db.add(user)
    db.commit()
    return {"message": "Password updated successfully"}

"""
# register
curl -sS -X POST http://localhost:8000/api/v1/auth/register \
 -H "Content-Type: application/json" \
 -d '{"email":"test@example.com","password":"secret123","full_name":"Test User"}'

# login
curl -sS -X POST http://localhost:8000/api/v1/auth/login \
 -H "Content-Type: application/x-www-form-urlencoded" \
 -d "username=test@example.com&password=secret123"

# me
ACCESS=PASTE_ACCESS_TOKEN_HERE
curl -sS http://localhost:8000/api/v1/auth/me -H "Authorization: Bearer $ACCESS"

# refresh
REFRESH=PASTE_REFRESH_TOKEN_HERE
curl -sS -X POST http://localhost:8000/api/v1/auth/refresh \
 -H "Content-Type: application/json" \
 -d "{\"refresh_token\":\"$REFRESH\"}"

"""