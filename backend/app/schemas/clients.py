from pydantic import BaseModel

from typing import Optional

class ClientBase(BaseModel):
    name: Optional[str] = None
    last_name: Optional[str] = None
    city: Optional[str] = None

class ClientCreate(ClientBase):
    pass

class ClientUpdate(ClientBase):
    pass

class Client(ClientBase):
    id: int

    class Config:
        from_attributes = True
