# app/api/routers/registrations.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from typing import List

from app.api.deps import get_db
from app.models.registration import Registration as RegistrationModel
from app.schemas.registrations import (
    RegistrationBase, RegistrationCreate, RegistrationUpdate
)

router = APIRouter(prefix="/registrations", tags=["registrations"])

@router.post("", response_model=RegistrationBase, status_code=status.HTTP_201_CREATED)
def create_registration(payload: RegistrationCreate, db: Session = Depends(get_db)):
    # Evitar duplicados product+client
    exists = (
        db.query(RegistrationModel)
        .filter(
            RegistrationModel.product_id == payload.product_id,
            RegistrationModel.client_id  == payload.client_id,
        )
        .first()
    )
    if exists:
        raise HTTPException(status_code=409, detail="Registration already exists for this product and client")

    obj = RegistrationModel(**payload.model_dump())
    db.add(obj); db.commit(); db.refresh(obj)

    # Cargar relaciones para respuesta anidada
    obj = (
        db.query(RegistrationModel)
        .options(joinedload(RegistrationModel.product), joinedload(RegistrationModel.client))
        .get(obj.id)
    )
    return obj

@router.get("", response_model=List[RegistrationBase])
def list_registrations(db: Session = Depends(get_db), skip: int = 0, limit: int = 100):
    q = (
        db.query(RegistrationModel)
        .options(joinedload(RegistrationModel.product), joinedload(RegistrationModel.client))
        .offset(skip).limit(limit)
    )
    return q.all()

@router.get("/{registration_id}", response_model=RegistrationBase)
def get_registration(registration_id: int, db: Session = Depends(get_db)):
    obj = (
        db.query(RegistrationModel)
        .options(joinedload(RegistrationModel.product), joinedload(RegistrationModel.client))
        .get(registration_id)
    )
    if not obj:
        raise HTTPException(status_code=404, detail="Registration not found")
    return obj

@router.put("/{registration_id}", response_model=RegistrationBase)
def update_registration(registration_id: int, payload: RegistrationUpdate, db: Session = Depends(get_db)):
    obj = db.get(RegistrationModel, registration_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Registration not found")

    data = payload.model_dump(exclude_unset=True)
    new_pid = data.get("product_id", obj.product_id)
    new_cid = data.get("client_id",  obj.client_id)

    # Validar duplicado si cambia la combinación
    dup = (
        db.query(RegistrationModel)
        .filter(
            RegistrationModel.product_id == new_pid,
            RegistrationModel.client_id  == new_cid,
            RegistrationModel.id != registration_id,
        )
        .first()
    )
    if dup:
        raise HTTPException(status_code=409, detail="Another registration with same product and client exists")

    for k, v in data.items():
        setattr(obj, k, v)

    db.commit(); db.refresh(obj)
    obj = (
        db.query(RegistrationModel)
        .options(joinedload(RegistrationModel.product), joinedload(RegistrationModel.client))
        .get(obj.id)
    )
    return obj

@router.delete("/{registration_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_registration(registration_id: int, db: Session = Depends(get_db)):
    obj = db.get(RegistrationModel, registration_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Registration not found")
    db.delete(obj); db.commit()
    return None
