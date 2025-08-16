# app/api/routers/visits.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from typing import List

from app.api.deps import get_db
from app.models.visit import Visit as VisitModel
from app.schemas.visits import Visit, VisitBase

router = APIRouter(prefix="/visits", tags=["visits"])

@router.post("", response_model=Visit, status_code=status.HTTP_201_CREATED)
def create_visit(payload: VisitBase, db: Session = Depends(get_db)):
    obj = VisitModel(**payload.model_dump())
    db.add(obj); db.commit(); db.refresh(obj)
    # recarga con relaciones para respuesta anidada
    obj = (
        db.query(VisitModel)
        .options(joinedload(VisitModel.client), joinedload(VisitModel.branch))
        .get(obj.id)
    )
    return obj

@router.get("", response_model=List[Visit])
def list_visits(db: Session = Depends(get_db), skip: int = 0, limit: int = 100):
    q = (
        db.query(VisitModel)
        .options(joinedload(VisitModel.client), joinedload(VisitModel.branch))
        .offset(skip).limit(limit)
    )
    return q.all()

@router.get("/{visit_id}", response_model=Visit)
def get_visit(visit_id: int, db: Session = Depends(get_db)):
    obj = (
        db.query(VisitModel)
        .options(joinedload(VisitModel.client), joinedload(VisitModel.branch))
        .get(visit_id)
    )
    if not obj:
        raise HTTPException(status_code=404, detail="Visit not found")
    return obj

@router.put("/{visit_id}", response_model=Visit)
def update_visit(visit_id: int, payload: VisitBase, db: Session = Depends(get_db)):
    obj = db.get(VisitModel, visit_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Visit not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(obj, k, v)
    db.commit(); db.refresh(obj)
    obj = (
        db.query(VisitModel)
        .options(joinedload(VisitModel.client), joinedload(VisitModel.branch))
        .get(obj.id)
    )
    return obj

@router.delete("/{visit_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_visit(visit_id: int, db: Session = Depends(get_db)):
    obj = db.get(VisitModel, visit_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Visit not found")
    db.delete(obj); db.commit()
    return None
