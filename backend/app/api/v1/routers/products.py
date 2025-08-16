from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.api.deps import get_db
from app.models.product import Product as ProductModel
from app.schemas.products import Product, ProductCreate, ProductUpdate
from app.models.user import User
from app.core.notifications import send_email, send_sms

router = APIRouter(prefix="/products", tags=["products"])

@router.post("", response_model=Product, status_code=status.HTTP_201_CREATED)
def create_product(payload: ProductCreate, db: Session = Depends(get_db)):
    data = payload.model_dump(exclude_unset=True, by_alias=False)

    obj = ProductModel(**data)
    db.add(obj)
    db.commit()
    db.refresh(obj)

    # 2) Armar el contenido de la notificación
    prod_name = getattr(obj, "name", f"ID {obj.id}")
    prod_desc = getattr(obj, "description", "") or ""

    subject = f"Nuevo producto: {prod_name}"
    text = (
        f"Se ha creado un nuevo producto.\n"
        f"Producto: {prod_name}\n"
        f"{('Descripción: ' + prod_desc) if prod_desc else ''}"
    )
    html = f"""
    <html>
      <body>
        <h3>Nuevo producto creado</h3>
        <p><b>Producto:</b> {prod_name}</p>
        {f"<p>{prod_desc}</p>" if prod_desc else ""}
      </body>
    </html>
    """

    # 3) Traer usuarios y enviar según su preferencia
    users = db.query(User).filter(User.is_active.is_(True)).all()

    for u in users:
        nt = (u.notification_type or "").strip().lower()

        # Enviar SMS si corresponde
        if nt in ("sms", "both"):
            if u.phone_number:
                try:
                    send_sms(u.phone_number, f"Nuevo producto: {prod_name}", transactional=True)
                except Exception as e:
                    # No detiene el flujo; en prod, loguea el error
                    pass

        # Enviar Email si corresponde (por defecto si nt vacío/None)
        if nt in ("email", "both", ""):
            if u.email:
                try:
                    send_email(
                        to=u.email,
                        subject=subject,
                        text=text,
                        html=html,
                        tags={"event": "product_created", "product_id": str(obj.id)},
                    )
                except Exception as e:
                    # No detiene el flujo; en prod, loguea el error
                    pass

    return obj

@router.get("", response_model=List[Product])
def list_products(db: Session = Depends(get_db), skip: int = 0, limit: int = 100):
    return db.query(ProductModel).offset(skip).limit(limit).all()

@router.get("/{product_id}", response_model=Product)
def get_product(product_id: int, db: Session = Depends(get_db)):
    obj = db.get(ProductModel, product_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Product not found")
    return obj

@router.put("/{product_id}", response_model=Product)
def update_product(product_id: int, payload: ProductUpdate, db: Session = Depends(get_db)):
    obj = db.get(ProductModel, product_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Product not found")

    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(obj, k, v)

    db.commit()
    db.refresh(obj)
    return obj

@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(product_id: int, db: Session = Depends(get_db)):
    obj = db.get(ProductModel, product_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Product not found")
    db.delete(obj)
    db.commit()
    return None
