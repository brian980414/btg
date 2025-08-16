from sqlalchemy import Column, Integer, ForeignKey, DateTime, func
from app.db import Base

from sqlalchemy.orm import relationship

class Visit(Base):
    __tablename__ = "visit"

    id = Column(Integer,primary_key=True,index=True)
    client_id =  Column(
        Integer,
        ForeignKey("client.id", ondelete="CASCADE"),
        nullable=False
    )
    branch_id =  Column(
        Integer,
        ForeignKey("branch.id", ondelete="CASCADE"),
        nullable=False
    )
    visit_date = Column(DateTime, nullable=True)
    client = relationship("Client", back_populates="visits")
    branch = relationship("Branch", back_populates="visits")


#alembic revision --autogenerate -m "add relation between user and client"
#alembic upgrade head
