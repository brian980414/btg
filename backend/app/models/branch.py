from sqlalchemy import String, Integer, Column
from app.db import Base

from sqlalchemy.orm import relationship

class Branch(Base):
    __tablename__ = "branch"

    id = Column(Integer,primary_key=True,index=True)
    name = Column(String(150),nullable=True)
    city = Column(String(150),nullable=True)

    availabilities = relationship(
        "Availability",
        back_populates="branch",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )
    visits = relationship(
        "Visit",
        back_populates="branch",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )