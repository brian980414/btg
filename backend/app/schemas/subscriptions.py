from pydantic import BaseModel, Field
from typing import Annotated
from datetime import datetime
AmountPositive = Annotated[int, Field(gt=0, description="Monto a vincular")]

class SubscribeIn(BaseModel):
    amount: AmountPositive

class SubscriptionOut(BaseModel):
    id: int
    product_id: int
    client_id: int
    amount: int
    status: str
    opened_at: datetime  
    canceled_at: datetime | None

    class Config:
        from_attributes = True
