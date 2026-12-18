
import re
from datetime import date, datetime
from enum import Enum
from typing import Optional

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
)


class InquiryStatus(str, Enum):
    NEW = "New"
    CONTACTED = "Contacted"
    SCHEDULED = "Scheduled"
    COMPLETED = "Completed"


class InquiryCreate(BaseModel):

    full_name: str = Field(
        min_length=2,
        max_length=120,
    )

    phone: str = Field(
        min_length=10,
        max_length=20,
    )

    email: Optional[str] = Field(
        default=None,
        max_length=150,
    )

    whatsapp_enabled: bool = True

    treatment: str = Field(
        min_length=2,
        max_length=100,
    )

    preferred_date: date

    time_slot: str = Field(
        min_length=3,
        max_length=50,
    )

    notes: Optional[str] = Field(
        default=None,
        max_length=1000,
    )

    @field_validator("full_name", "treatment", "time_slot")
    @classmethod
    def validate_required_text(cls, value: str):
        value = value.strip()
        if not value:
            raise ValueError("This field cannot be empty.")
        return value

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value: str):
        cleaned = re.sub(r"[\s()-]", "", value)

        if cleaned.startswith("+"):
            cleaned = cleaned[1:]

        if not cleaned.isdigit() or not 10 <= len(cleaned) <= 15:
            raise ValueError(
                "Enter a valid phone number with 10 to 15 digits."
            )

        return cleaned

    @field_validator("email")
    @classmethod
    def validate_email(cls, value):
        if value is None or not value.strip():
            return None

        value = value.strip()

        if not re.fullmatch(
            r"[^@\s]+@[^@\s]+\.[^@\s]+",
            value,
        ):
            raise ValueError("Enter a valid email address.")

        return value

    @field_validator("preferred_date")
    @classmethod
    def validate_preferred_date(cls, value: date):
        if value < date.today():
            raise ValueError("Preferred date cannot be in the past.")
        return value


class InquiryUpdate(BaseModel):

    status: Optional[InquiryStatus] = None

    receptionist_notes: Optional[str] = Field(
        default=None,
        max_length=2000,
    )


class InquiryResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    id: int

    full_name: str

    phone: str

    email: Optional[str] = None

    whatsapp_enabled: bool

    treatment: str

    preferred_date: date

    time_slot: str

    notes: Optional[str] = None

    status: InquiryStatus

    receptionist_notes: Optional[str] = None

    created_at: datetime

    updated_at: datetime


class AdminLogin(BaseModel):

    username: str = Field(
        min_length=1,
        max_length=100,
    )

    password: str = Field(
        min_length=1,
        max_length=200,
    )


class AdminLoginResponse(BaseModel):

    access_token: str

    token_type: str = "bearer"

    expires_in: int

    username: str
