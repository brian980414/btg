from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import get_settings
from app.db import init_db
from app.api.v1.api import api_v1
from pydantic import BaseModel

from dotenv import load_dotenv
load_dotenv()

settings = get_settings()
app = FastAPI(title=settings.APP_NAME)


app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_v1)

@app.get("/")
def root():
    return {"ok": True}

