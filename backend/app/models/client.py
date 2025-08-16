from sqlalchemy import Column, String, Integer, ForeignKey
from app.db import Base
from sqlalchemy.orm import relationship

class Client(Base):
    __tablename__ = "client"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(256), nullable=False, unique=True, index=True)
    last_name = Column(String(150), nullable=True)
    city = Column(String(150), nullable=True)
    current_balance = Column(Integer,nullable=True)
    
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)

    registrations = relationship(
        "Registration", 
        back_populates="client",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )
    visits = relationship(
        "Visit",
        back_populates="client",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )

    user = relationship("User", back_populates="client")