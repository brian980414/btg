from pydantic import BaseModel, EmailStr, Field
from typing import Optional

class UserBase(BaseModel):
    email: EmailStr
    full_name: str | None = None
    is_active: bool | None = None
    phone_number: str | None = None
    notification_type: str | None = None

class UserCreate(UserBase):
    full_name: str
    email: str
    password: str
    phone_number: str | None = None
    notification_type: str | None = None
    city: str | None = None
    current_balance: int = Field(..., ge=500000) 

class UserOut(UserBase):
    id: int
    is_active: bool
    class Config:
        from_attributes = True

class TokenPair(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"

class ForgotPasswordIn(BaseModel):
    email: EmailStr

class ResetPasswordIn(BaseModel):
    token: str
    new_password: str = Field(min_length=8)

class UserUpdate(BaseModel):
    full_name: Optional[str] = Field(None, max_length=256)
    phone_number: Optional[str] = Field(None, max_length=20)
    notification_type: Optional[str] = Field(None, max_length=50)

class UserOut(BaseModel):
    id: int
    email: str
    full_name: Optional[str]
    phone_number: Optional[str]
    notification_type: Optional[str]
    is_active: bool

    class Config:
        orm_mode = True