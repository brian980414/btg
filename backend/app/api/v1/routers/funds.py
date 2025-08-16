# app/api/v1/routers/funds.py
import uuid
from fastapi import APIRouter, Depends, BackgroundTasks, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.db import get_db
from app.models.client import Client
from app.models.product import Product
from app.models.registration import Registration
from app.schemas.subscriptions import SubscribeIn, SubscriptionOut
from app.services.txlog import log_client_tx
# -> importa tu dependencia que devuelve el Client del usuario actual
from app.api.deps import get_current_user  # ajusta el import a tu proyecto

router = APIRouter(prefix="/funds", tags=["funds"])

def subscribe(
    product_id: int,
    payload: SubscribeIn,
    bg: BackgroundTasks,
    db: Session = Depends(get_db),
    me: Client = Depends(get_current_user),
):
    product: Product | None = db.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Fondo no encontrado")

    amount = int(payload.amount)

    min_amount = product.minimum_amount or 0
    if amount < min_amount:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"El monto mínimo de vinculación para {product.name} es {min_amount}",
        )

    balance_before = me.current_balance or 0           # <-- CAPTURA ANTES
    if balance_before < amount:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"No tiene saldo disponible para vincularse al fondo {product.name}",
        )

    existing = db.execute(
        select(Registration).where(
            Registration.client_id == me.id,
            Registration.product_id == product.id,
            Registration.status == "ACTIVE",
        )
    ).scalar_one_or_none()
    if existing:
        raise HTTPException(status_code=409, detail="Ya existe una suscripción activa a este fondo")

    reg = Registration(
        client_id=me.id,
        product_id=product.id,
        amount=amount,
        status="ACTIVE",
    )
    db.add(reg)
    me.current_balance = balance_after = balance_before - amount  # <-- DESPUÉS

    db.commit()
    db.refresh(reg)

    # Log en Mongo (background) con ambos balances
    bg.add_task(
        log_client_tx,
        client_id=str(me.id),
        product_id=str(product.id),
        tx_type="APERTURA",
        amount=amount,
        balance_before=balance_before,          # <-- AGREGA ESTO
        balance_after=balance_after,
        event_id=str(uuid.uuid4()),
        product_name=product.name if product else None,
    )

    return reg


@router.post("/{registration_id}/cancel", response_model=SubscriptionOut)
def cancel_subscription(
    registration_id: int,
    bg: BackgroundTasks,
    db: Session = Depends(get_db),
    me: Client = Depends(get_current_user),
):
    # 1) buscar registro activo del cliente actual
    reg = db.execute(
        select(Registration)
        .where(
            Registration.id == registration_id,
            Registration.client_id == me.id,
            Registration.status == "ACTIVE",
        )
    ).scalar_one_or_none()

    if not reg:
        raise HTTPException(status_code=404, detail="Suscripción activa no encontrada")

    product: Product | None = db.get(Product, reg.product_id)

    # 2) acreditar saldo y marcar cancelada
    balance_before = me.current_balance or 0
    me.current_balance = balance_before + reg.amount
    reg.status = "CANCELED"
    # si tu modelo tiene canceled_at lo puedes setear con func.now()

    db.commit()
    db.refresh(reg)

    # 3) log en Mongo (background)
    bg.add_task(
        log_client_tx,
        client_id=str(me.id),
        product_id=str(reg.product_id),
        tx_type="CANCELACION",
        amount=reg.amount,
        balance_after=me.current_balance,
        event_id=str(uuid.uuid4()),
        product_name=product.name if product else None,
    )

    return reg
