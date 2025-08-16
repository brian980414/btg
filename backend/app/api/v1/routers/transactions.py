from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from app.db import get_db
from app.schemas.transactions import TransactionOut
from app.api.deps import get_current_user_id
from app.core.mongo import get_tx_collection
from app.services.transaction_service import get_transaction_history

router = APIRouter(prefix="/transactions", tags=["transactions"])

@router.get("/", response_model=List[TransactionOut])
def list_transactions(
    db: Session = Depends(get_db),
    tx_collection = Depends(get_tx_collection),
    user_id: int = Depends(get_current_user_id),
):
    return get_transaction_history(db, tx_collection, user_id=user_id)
