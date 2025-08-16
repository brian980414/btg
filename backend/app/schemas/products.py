from pydantic import BaseModel
from typing import Optional

class ProductBase(BaseModel):
    name: Optional[str] = None
    product_type: Optional[str] = None
    minimum_amount: Optional[int] = 0

class ProductCreate(ProductBase):
    pass

class ProductUpdate(ProductBase):
    pass

class Product(ProductBase):
    id: int
    minimum_amount: int

    class Config:
        from_attributes = True