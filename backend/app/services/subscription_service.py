import uuid
from datetime import datetime, timezone
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.models.user import User
from app.models.client import Client
from app.models.product import Product
from app.models.registration import Registration
from app.core.notifications import send_email, send_sms
from app.services.txlog import log_client_tx 
from app.core.notifications import send_email, send_sms

INSUFFICIENT_FUNDS_MSG = "No tiene saldo disponible para vincularse al fondo {fondo}"


def subscribe_to_fund_sql(
    db: Session,
    tx_collection=None,
    *,
    user_id: int,
    product_id: int,
    amount: int
) -> Registration:
    with db.begin():
        user = db.get(User, user_id)
        if not user or not user.client:
            raise HTTPException(status_code=404, detail="Cliente no encontrado para el usuario")
        client: Client = user.client

        product: Product | None = db.get(Product, product_id)
        if not product:
            raise HTTPException(status_code=404, detail="Fondo no encontrado")

        # 1) Mínimo del fondo
        min_amount = product.minimum_amount or 0
        if amount < min_amount:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"El monto mínimo de vinculación para {product.name} es {min_amount}",
            )

        # 2) Saldo suficiente
        balance_before = client.current_balance or 0
        if balance_before < amount:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=INSUFFICIENT_FUNDS_MSG.format(fondo=product.name or str(product.id)),
            )

        # 3) Evitar duplicado activo
        existing = db.execute(
            select(Registration).where(
                Registration.client_id == client.id,
                Registration.product_id == product.id,
                Registration.status == "ACTIVE",
            )
        ).scalar_one_or_none()
        if existing:
            raise HTTPException(status_code=409, detail="Ya existe una suscripción activa a este fondo")

        # 4) Crear registro y debitar saldo
        reg = Registration(
            client_id=client.id,
            product_id=product.id,
            amount=amount,
            status="ACTIVE",
        )
        db.add(reg)

        client.current_balance = balance_after = (balance_before - amount)

        db.flush()   # asegura que reg.id esté disponible
        db.refresh(reg)

    """
    # 5) Log en Mongo: APERTURA
    tx_doc = {
        "event_id": str(uuid.uuid4()),
        "client_id": str(client.id),
        "product_id": str(product.id),
        "type": "APERTURA",
        "amount": reg.amount,
        "balance_before": balance_before,
        "balance_after": client.current_balance,
        "created_at": datetime.now(timezone.utc),
    }

    #try:
    tx_collection.insert_one(tx_doc)
    """

    message = f"Su suscripción al fondo {product.name} por {amount:,} COP ha sido registrada."
    try:
        if user.notification_type == "email":
            send_email(user.email, "Suscripción registrada", message, html=f"<p>{message}</p>")
        elif user.notification_type == "sms":
            send_sms(user.phone_number, message)
    except Exception as e:
        print(f"Error enviando notificación de suscripción: {e}")

    return reg


def cancel_subscription_sql(
    db, tx_collection, *, user_id: int, registration_id: int
):
    with db.begin():
        reg = db.execute(
            select(Registration)
            .join(Client)
            .where(
                Registration.id == registration_id,
                Client.user_id == user_id,
                Registration.status == "ACTIVE",
            )
        ).scalar_one_or_none()

        if not reg:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Suscripción activa no encontrada",
            )

        client = reg.client
        balance_before = client.current_balance or 0
        client.current_balance = balance_before + reg.amount

        reg.status = "CANCELED"
        reg.canceled_at = datetime.now(timezone.utc)

        product = reg.product

        tx_doc = {
            "event_id": str(uuid.uuid4()),
            "client_id": str(client.id),
            "product_id": str(product.id),
            "type": "CANCELACION",
            "amount": reg.amount,
            "balance_before": balance_before,
            "balance_after": client.current_balance,
            "created_at": datetime.now(timezone.utc),
        }

    # Guardar log en Mongo
    try:
        tx_collection.insert_one(tx_doc)
    except Exception as e:
        print(f"Error guardando transacción en Mongo: {e}")

    # Notificación
    message = f"Su suscripción al fondo {product.name} ha sido cancelada. Se han devuelto {reg.amount:,} COP a su saldo."
    already_notified = False
    try:
        doc = tx_collection.find_one({"event_id": tx_doc["event_id"]})
        already_notified = bool(doc and doc.get("notified") is True)
    except Exception:
        pass  # si Mongo falla aquí, igual intentamos notificar

    if not already_notified:
        #try:
        msg_id = None
        if reg.client.user.notification_type == "email":
            msg_id = send_email(
                reg.client.user.email,
                "Suscripción cancelada",
                message,
                html=f"<p>{message}</p>",
                tags={
                    "event": "CANCELACION",
                    "event_id": tx_doc["event_id"],
                    "registration_id": str(registration_id),
                    "client_id": str(client.id),
                    "product_id": str(product.id),
                },
            )
        elif reg.client.user.notification_type == "sms":
            print("entre")
            msg_id = send_sms("+573208863999", message)#reg.client.user.phone_number
        # marca como notificado para no repetir
        try:
            tx_collection.update_one(
                {"event_id": tx_doc["event_id"]},
                {"$set": {"notified": True, "notify_msg_id": msg_id}},
                upsert=True,
            )
        except Exception:
            pass
    #except Exception as e:
    #        # No rompas el flujo del cancel por un problema de notificación
    #        print(f"Error enviando notificación de cancelación: {e}")

    return reg
