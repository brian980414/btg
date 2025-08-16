#!/usr/bin/env bash
set -euo pipefail

echo "==> Entrypoint iniciado"

: "${SQLALCHEMY_DATABASE_URI:?SQLALCHEMY_DATABASE_URI no está definido}"

echo "==> Esperando a la base de datos..."
python - <<'PY'
import os, time
import psycopg
from urllib.parse import urlparse

url = os.environ["SQLALCHEMY_DATABASE_URI"]
p = urlparse(url.replace("+psycopg","").replace("+asyncpg",""))
host, port = p.hostname, p.port or 5432
db, user, pwd = p.path.lstrip("/"), p.username, p.password

for i in range(30):
    try:
        with psycopg.connect(host=host, port=port, dbname=db, user=user, password=pwd, connect_timeout=3) as conn:
            with conn.cursor() as cur:
                cur.execute("SELECT 1;")
        print("DB OK")
        break
    except Exception as e:
        print(f"DB aún no lista ({i+1}/30): {e}")
        time.sleep(2)
else:
    raise SystemExit("No se pudo conectar a la DB a tiempo.")
PY

echo "==> Ejecutando migraciones Alembic..."
alembic upgrade head

echo "==> Sembrando datos iniciales (productos y admin)..."
python - <<'PY'
import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Crear engine/session directo desde la URL
SQLALCHEMY_DATABASE_URI = os.environ["SQLALCHEMY_DATABASE_URI"]
engine = create_engine(SQLALCHEMY_DATABASE_URI, pool_pre_ping=True, future=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)

# Importar modelos
try:
    from app.models.product import Product
except Exception:
    from app.models import Product

try:
    from app.models.user import User
except Exception:
    from app.models import User

# Hash de contraseña flexible
def _fallback_hash(p: str) -> str:
    try:
        from app.core.security import get_password_hash
        return get_password_hash(p)  # usa tu función si existe
    except Exception:
        try:
            from passlib.context import CryptContext
            _ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")
            return _ctx.hash(p)
        except Exception:
            import hashlib
            return hashlib.sha256(p.encode()).hexdigest()  # último recurso

SEED_PRODUCTS = [
    # name, product_type, minimum_amount (COP)
    ("FPV_BTG_PACTUAL_RECAUDADORA", "FPV",  75000),
    ("FPV_BTG_PACTUAL_ECOPETROL",   "FPV", 125000),
    ("DEUDAPRIVADA",                "FIC",  50000),
    ("FDO-ACCIONES",                "FIC", 250000),
    ("FPV_BTG_PACTUAL_DINAMICA",    "FPV", 100000),
]

ADMIN_EMAIL = "admin@admin.com"
ADMIN_PASS  = "P4ssw0rd!2025"

with SessionLocal() as db:
    # Products (id autoincrement; usamos name como clave natural)
    for name, ptype, amount in SEED_PRODUCTS:
        exists = db.query(Product).filter(Product.name == name).first()
        if not exists:
            db.add(Product(name=name, product_type=ptype, minimum_amount=amount))

    # Admin user
    admin = db.query(User).filter(User.email == ADMIN_EMAIL).first()
    if not admin:
        hpw = _fallback_hash(ADMIN_PASS)
        admin = User(
            email=ADMIN_EMAIL,
            hashed_password=hpw,
            full_name="admin",
            is_active=True,
            phone_number="0",
            notification_type="email",
        )
        db.add(admin)

    db.commit()

print("Seed OK")
PY

echo "==> Iniciando Uvicorn..."
exec uvicorn app.main:app --host 0.0.0.0 --port 8000
