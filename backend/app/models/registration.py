from sqlalchemy import Column, String, Integer, ForeignKey, DateTime, func
from app.db import Base

from sqlalchemy.orm import relationship

class Registration(Base):
    __tablename__ = "registration"

    id = Column(Integer,primary_key=True,index=True)
    product_id =  Column(
        Integer,
        ForeignKey("product.id", ondelete="CASCADE"),
        nullable=False
    )
    client_id =  Column(
        Integer,
        ForeignKey("client.id", ondelete="CASCADE"),
        nullable=False
    )
    amount = Column(Integer, nullable=False)
    status = Column(String(20), nullable=False, index=True, default="ACTIVE")
    opened_at = Column(DateTime, server_default=func.now(), nullable=False)
    canceled_at = Column(DateTime, nullable=True)

    product = relationship("Product", back_populates="registration")
    client = relationship("Client", back_populates="registrations")