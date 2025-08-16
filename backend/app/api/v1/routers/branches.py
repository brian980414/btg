from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.api.deps import get_db
from app.models.branch import Branch as BranchModel
from app.schemas.branches import Branch, BranchCreate, BranchUpdate

router = APIRouter(prefix="/branches", tags=["branches"])

@router.post("", response_model=Branch, status_code=status.HTTP_201_CREATED)
def create_branch(payload: BranchCreate, db: Session = Depends(get_db)):
    obj = BranchModel(name=payload.name, city=payload.city)
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@router.get("", response_model=List[Branch])
def list_branches(db: Session = Depends(get_db), skip: int = 0, limit: int = 100):
    return db.query(BranchModel).offset(skip).limit(limit).all()

@router.get("/{branch_id}", response_model=Branch)
def get_branch(branch_id: int, db: Session = Depends(get_db)):
    obj = db.query(BranchModel).get(branch_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Branch not found")
    return obj

@router.put("/{branch_id}", response_model=Branch)
def update_branch(branch_id: int, payload: BranchUpdate, db: Session = Depends(get_db)):
    obj = db.query(BranchModel).get(branch_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Branch not found")
    # actualizaciones parciales
    if payload.name is not None:
        obj.name = payload.name
    if payload.city is not None:
        obj.city = payload.city
    db.commit()
    db.refresh(obj)
    return obj

@router.delete("/{branch_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_branch(branch_id: int, db: Session = Depends(get_db)):
    obj = db.query(BranchModel).get(branch_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Branch not found")
    db.delete(obj)
    db.commit()
    return None
