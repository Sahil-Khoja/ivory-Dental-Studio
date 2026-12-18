
from datetime import datetime, timezone

from sqlalchemy import (
    Boolean,
    Column,
    Date,
    DateTime,
    Integer,
    String,
    Text,
    Index,
)

from database import Base


class Inquiry(Base):
    __tablename__ = "inquiries"

    id = Column(Integer, primary_key=True, index=True)

    full_name = Column(String(120), nullable=False, index=True)

    phone = Column(String(20), nullable=False, index=True)

    email = Column(String(150), nullable=True)

    whatsapp_enabled = Column(
        Boolean,
        nullable=False,
        default=True,
    )

    treatment = Column(String(100), nullable=False, index=True)

    preferred_date = Column(Date, nullable=False)

    time_slot = Column(String(50), nullable=False)

    notes = Column(Text, nullable=True)

    status = Column(
        String(20),
        nullable=False,
        default="New",
        index=True,
    )

    receptionist_notes = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        index=True,
    )

    updated_at = Column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    __table_args__ = (
        Index("ix_inquiries_status_created", "status", "created_at"),
    )

    def __repr__(self):
        return (
            f"<Inquiry id={self.id} "
            f"name={self.full_name!r} "
            f"status={self.status!r}>"
        )
