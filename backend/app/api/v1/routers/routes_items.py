from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()

class Item(BaseModel):
    id: int
    name: str

_FAKE_DB = [
    Item(id=1, name="Keyboard"),
    Item(id=2, name="Mouse"),
]

@router.get("/items", response_model=list[Item], summary="List items")
def list_items():
    return _FAKE_DB
