from sqlalchemy import Column, String, Integer, ForeignKey
from app.db import Base

from sqlalchemy.orm import relationship

class Availability(Base):
    __tablename__ = "availability"

    id = Column(Integer,primary_key=True,index=True)
    product_id =  Column(
        Integer,
        ForeignKey("product.id", ondelete="CASCADE"),
        nullable=False
    )
    branch_id =  Column(
        Integer,
        ForeignKey("branch.id", ondelete="CASCADE"),
        nullable=False
    )

    product = relationship("Product", back_populates="availabilities")
    branch = relationship("Branch", back_populates="availabilities")