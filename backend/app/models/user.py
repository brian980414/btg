from sqlalchemy import Column, Integer, String, Boolean, UniqueConstraint
from app.db import Base

from sqlalchemy.orm import relationship

class User(Base):
    __tablename__ = "users"
    __table_args__ = (UniqueConstraint("email", name="uq_user_email"),)

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(256), nullable=False, unique=True, index=True)
    hashed_password = Column(String(256), nullable=False)
    full_name = Column(String(256), nullable=True)
    is_active = Column(Boolean, default=True)
    phone_number = Column(String(20), nullable=True)
    notification_type = Column(String(50), nullable=True)

    client = relationship("Client", uselist=False, back_populates="user", cascade="all, delete")