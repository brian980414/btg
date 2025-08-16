from fastapi import APIRouter, Depends, HTTPException
from app.core.security import decode_token
from app.db import get_db
from sqlalchemy.orm import Session
from app.models import User
from app.ai_agent import get_agent
from fastapi.security import OAuth2PasswordBearer
from app.core.config import get_settings

router = APIRouter(prefix="/ai", tags=["AI"])

settings = get_settings()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_PREFIX}/auth/login")

@router.post("")
def ask_ai(query: str, token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    try:
        payload = decode_token(token)
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        email = payload.get("sub")
    except:
        raise HTTPException(status_code=401, detail="Invalid token")

    user = db.query(User).filter(User.email == email).first()
    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="Inactive user")

    
    agent = get_agent()
    question = f"""
        Hay cinco entidades principales: cliente, producto, sucursal, inscripción, disponibilidad y visitan. 
        - Un cliente puede inscribirse a muchos productos (tabla intermedia: inscripción).
        - Un producto puede estar disponible en muchas sucursales (tabla intermedia: disponibilidad).
        - Un cliente puede visitar muchas sucursales en diferentes fechas (tabla visitan).
        - Las llaves primarias están en las tablas principales, y las intermedias contienen llaves foráneas para establecer relaciones.

        Usuario: {user.email}. 
        Pregunta: {query}
        con base en el usuario email puedes tener el id del usuario y relacionarlo con el campo user_is de la tabla client para saber la informacion de quien te habla 
        responde en el idioma que te preguntaron
        solo debes brindar informacion de {user.full_name}

        el producto con monto minimo mas grande son considerados mejores por que deben dar mejor rentabilidad

    """
    return agent.invoke({"input": question},return_only_outputs=False)
