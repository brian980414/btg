from sqlalchemy import Column, String, Integer
from app.db import Base

from sqlalchemy.orm import relationship

class Product(Base):
    __tablename__ = "product"

    id = Column(Integer,primary_key=True,index=True)
    name = Column(String(250),nullable=True)
    product_type = Column(String(250),nullable=True)
    minimum_amount = Column(Integer,nullable=True)


    registration = relationship(
        "Registration",
        back_populates="product",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )
    availabilities = relationship(
        "Availability",
        back_populates="product",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )