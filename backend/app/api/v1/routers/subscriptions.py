# app/api/routers/subscriptions.py
from fastapi import APIRouter, Depends, Path, Query, HTTPException
from sqlalchemy.orm import Session, joinedload
from app.db import get_db
from app.schemas.registrations import SubscribeRequest, RegistrationOut, CancelSubscriptionResponse
from app.services.subscription_service import subscribe_to_fund_sql, cancel_subscription_sql
from app.api.deps import get_current_user_id
from typing import List, Optional
from app.models.client import Client
from app.schemas.subscriptions import SubscriptionOut
from app.models.registration import Registration
from sqlalchemy import select

from app.schemas.registrations import CancelSubscriptionResponse
from app.api.deps import get_current_user_id
from app.core.mongo import get_tx_collection


router = APIRouter(prefix="/funds", tags=["subscriptions"])

@router.get("/", response_model=List[SubscriptionOut])  # <-- usa "/" en vez de ""
def list_subscriptions(
    status: Optional[str] = Query(None, description="ACTIVE | CANCELED"),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
    me: Client = Depends(get_current_user_id),
):
    stmt = (
        select(Registration)
        .options(joinedload(Registration.product))
        .where(Client.user_id == me)
        .order_by(Registration.opened_at.desc())
        .limit(limit).offset(offset)
    )
    if status:
        stmt = stmt.where(Registration.status == status.upper())

    return db.execute(stmt).scalars().all()


@router.get("/{registration_id}", response_model=SubscriptionOut)
def get_subscription(
    registration_id: int,
    db: Session = Depends(get_db),
    me: Client = Depends(get_current_user_id),
):
    sub = (
        db.query(Registration)
        .options(joinedload(Registration.product))
        .filter(
            Registration.id == registration_id,
            Registration.client_id == me.id,
        )
        .first()
    )
    if not sub:
        raise HTTPException(status_code=404, detail="Suscripción no encontrada")
    return sub

@router.post("/{product_id}/subscribe", response_model=RegistrationOut, status_code=201)
def subscribe(
    product_id: int = Path(..., gt=0),
    body: SubscribeRequest = ...,
    db: Session = Depends(get_db),
    tx_collection = Depends(get_tx_collection),
    user_id: int = Depends(get_current_user_id),
):
    reg = subscribe_to_fund_sql(
        db, tx_collection=tx_collection,user_id=user_id, product_id=product_id, amount=body.amount
    )
    return reg




@router.post("/{registration_id}/cancel", response_model=CancelSubscriptionResponse)
def cancel_subscription(
    registration_id: int,
    db: Session = Depends(get_db),
    tx_collection = Depends(get_tx_collection),
    user_id: int = Depends(get_current_user_id),
):
    reg = cancel_subscription_sql(
        db, tx_collection, user_id=user_id, registration_id=registration_id
    )
    return reg

