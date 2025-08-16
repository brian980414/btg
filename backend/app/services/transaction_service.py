# app/services/transaction_service.py
from typing import List
from app.models.client import Client
from fastapi import HTTPException

def get_transaction_history(db, tx_collection, *, user_id: int) -> list[dict]:
    # 1) Resolver client_id desde Postgres
    client = db.query(Client).filter(Client.user_id == user_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")

    # 2) Consultar en Mongo por client_id
    cursor = tx_collection.find(
        {"client_id": str(client.id)}
    ).sort("created_at", -1)  # -1 para descendente

    # 3) Convertir a lista de dicts
    transactions = list(cursor)
    return transactions
