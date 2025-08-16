from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from uuid import UUID

class TransactionDoc(BaseModel):
    event_id: UUID
    client_id: int
    product_id: Optional[int] = None
    type: str  # "SUBSCRIBE" | "CANCEL"
    amount: int
    balance_after: int
    created_at: datetime = Field(...)

    class Config:
        from_attributes = True


class TransactionOut(BaseModel):
    event_id: str
    client_id: str
    product_id: str
    type: str
    amount: int
    balance_before: int
    balance_after: int
    created_at: datetime