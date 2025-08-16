from pydantic import BaseModel
from typing import Optional
from .products import Product
from .branches import Branch

class AvailabilityBase(BaseModel):
    product_id: int
    branch_id: int

class AvailabilityCreate(AvailabilityBase):
    pass

class AvailabilityUpdate(BaseModel):
    product_id: Optional[int] = None
    branch_id: Optional[int] = None

class Availability(AvailabilityBase):
    id: int
    product: Product
    branch: Branch

    class Config:
        from_attributes = True