from pydantic import BaseModel
from datetime import datetime
from typing import Optional
from .clients import Client
from .branches import Branch

class VisitBase(BaseModel):
    client_id: int
    branch_id: int
    visit_date: Optional[datetime] = None

class Visit(VisitBase):
    id: int
    client: Client
    branch: Branch

    class Config:
        from_attributes = True
