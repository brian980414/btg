from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from typing import List

from app.api.deps import get_db
from app.models.availability import Availability as AvailabilityModel
from app.schemas.availabilities import (
    Availability, AvailabilityCreate, AvailabilityUpdate
)

router = APIRouter(prefix="/availability", tags=["availability"])

@router.post("", response_model=Availability, status_code=status.HTTP_201_CREATED)
def create_availability(payload: AvailabilityCreate, db: Session = Depends(get_db)):
    # evita duplicados (product_id + branch_id)
    exists = (
        db.query(AvailabilityModel)
        .filter(
            AvailabilityModel.product_id == payload.product_id,
            AvailabilityModel.branch_id == payload.branch_id,
        )
        .first()
    )
    if exists:
        raise HTTPException(status_code=409, detail="Availability already exists for this product and branch")

    obj = AvailabilityModel(**payload.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    # recarga con relaciones para respuesta anidada
    obj = (
        db.query(AvailabilityModel)
        .options(joinedload(AvailabilityModel.product), joinedload(AvailabilityModel.branch))
        .get(obj.id)
    )
    return obj

@router.get("", response_model=List[Availability])
def list_availability(db: Session = Depends(get_db), skip: int = 0, limit: int = 100):
    q = (
        db.query(AvailabilityModel)
        .options(joinedload(AvailabilityModel.product), joinedload(AvailabilityModel.branch))
        .offset(skip).limit(limit)
    )
    return q.all()

@router.get("/{availability_id}", response_model=Availability)
def get_availability(availability_id: int, db: Session = Depends(get_db)):
    obj = (
        db.query(AvailabilityModel)
        .options(joinedload(AvailabilityModel.product), joinedload(AvailabilityModel.branch))
        .get(availability_id)
    )
    if not obj:
        raise HTTPException(status_code=404, detail="Availability not found")
    return obj

@router.put("/{availability_id}", response_model=Availability)
def update_availability(availability_id: int, payload: AvailabilityUpdate, db: Session = Depends(get_db)):
    obj = db.get(AvailabilityModel, availability_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Availability not found")

    data = payload.model_dump(exclude_unset=True)
    # si te cambian ambos, valida duplicado
    new_pid = data.get("product_id", obj.product_id)
    new_bid = data.get("branch_id", obj.branch_id)
    dup = (
        db.query(AvailabilityModel)
        .filter(
            AvailabilityModel.product_id == new_pid,
            AvailabilityModel.branch_id == new_bid,
            AvailabilityModel.id != availability_id,
        )
        .first()
    )
    if dup:
        raise HTTPException(status_code=409, detail="Another availability with same product and branch exists")

    for k, v in data.items():
        setattr(obj, k, v)

    db.commit()
    db.refresh(obj)
    obj = (
        db.query(AvailabilityModel)
        .options(joinedload(AvailabilityModel.product), joinedload(AvailabilityModel.branch))
        .get(obj.id)
    )
    return obj

@router.delete("/{availability_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_availability(availability_id: int, db: Session = Depends(get_db)):
    obj = db.get(AvailabilityModel, availability_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Availability not found")
    db.delete(obj)
    db.commit()
    return None
