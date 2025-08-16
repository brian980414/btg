# app/services/txlog.py
from datetime import datetime, timezone
from app.core.mongo import get_tx_collection

def log_client_tx(
    *,
    client_id,
    product_id,
    tx_type,              # "APERTURA" | "CANCELACION"
    amount,
    balance_before,       # requerido
    balance_after,
    event_id,
    product_name=None,
    created_at=None,
):
    col = get_tx_collection()
    if not col:
        return
    doc = {
        "event_id": str(event_id),
        "client_id": str(client_id),
        "product_id": str(product_id),
        "product_name": product_name,
        "type": tx_type,
        "amount": int(amount),
        "balance_before": int(balance_before),
        "balance_after": int(balance_after),
        "created_at": created_at or datetime.now(timezone.utc),
    }
    try:
        col.insert_one(doc)
    except Exception:
        pass
