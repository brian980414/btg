from pydantic import BaseModel
from typing import Optional

class BranchesBase(BaseModel):
    name: Optional[str] = None
    city: Optional[str] = None

class BranchCreate(BranchesBase):
    pass

class BranchUpdate(BranchesBase):
    pass

class Branch(BranchesBase):
    id: int

    class Config:
        from_attributes = True