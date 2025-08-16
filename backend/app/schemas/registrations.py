from datetime import datetime
from pydantic import BaseModel, conint, Field
from .clients import Client
from .products import Product
from typing import Optional,Annotated

class RegistrationBase(BaseModel):
    product_id: int
    client_id: int

AmountPositive = Annotated[int, Field(gt=0, description="Monto a vincular")]

class SubscribeRequest(BaseModel):
    amount: AmountPositive

class RegistrationCreate(RegistrationBase):
    pass

class RegistrationUpdate(BaseModel):
    product_id: Optional[int] = None
    client_id: Optional[int] = None

class RegistrationOut(RegistrationBase):
    product_id: int
    client_id: int
    amount: int
    status: str
    opened_at: datetime | None = None
    canceled_at: datetime | None = None

    class Config:
        from_attributes = True

class CancelSubscriptionResponse(BaseModel):
    id: int
    product_id: int
    client_id: int
    amount: int
    status: str
    opened_at: datetime
    canceled_at: datetime

    class Config:
        from_attributes = True