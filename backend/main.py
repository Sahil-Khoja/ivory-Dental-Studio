
import os
import hashlib
import hmac
from contextlib import asynccontextmanager
from datetime import date, datetime, timedelta, timezone

from dotenv import load_dotenv
from fastapi import FastAPI, Depends, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from sqlalchemy import or_
from sqlalchemy.orm import Session

from database import Base, engine, get_db
from models import Inquiry
from schemas import (
    InquiryCreate,
    InquiryUpdate,
    InquiryResponse,
    AdminLogin,
    AdminLoginResponse,
    InquiryStatus,
)

load_dotenv()

APP_NAME = os.getenv("APP_NAME", "Dental Clinic API")
ADMIN_USERNAME = os.getenv("ADMIN_USERNAME", "admin")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "")
SECRET_KEY = os.getenv("SECRET_KEY", "")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60")
)

if len(SECRET_KEY) < 32:
    raise RuntimeError("SECRET_KEY in backend/.env must be at least 32 characters.")
if not ADMIN_PASSWORD:
    raise RuntimeError("ADMIN_PASSWORD is missing from backend/.env.")

def password_digest(password: str) -> bytes:
    return hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        SECRET_KEY.encode("utf-8"),
        310000,
    )

def verify_admin_password(password: str) -> bool:
    return hmac.compare_digest(
        password_digest(password),
        password_digest(ADMIN_PASSWORD),
    )

def create_access_token(username: str) -> str:
    expires_at = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )
    return jwt.encode(
        {"sub": username, "exp": expires_at},
        SECRET_KEY,
        algorithm=ALGORITHM,
    )

security = HTTPBearer(auto_error=False)

def get_current_admin(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
):
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        payload = jwt.decode(
            credentials.credentials,
            SECRET_KEY,
            algorithms=[ALGORITHM],
        )
        username = payload.get("sub")
        if username != ADMIN_USERNAME:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid admin account",
            )
        return username
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

def seed_database():
    db = next(get_db())
    try:
        if db.query(Inquiry).first():
            return

        samples = [
            Inquiry(
                full_name="Demo Patient One",
                phone="919876500001",
                email="demo1@example.com",
                whatsapp_enabled=True,
                treatment="Root Canal Treatment",
                preferred_date=date.today() + timedelta(days=2),
                time_slot="10:00 AM - 11:00 AM",
                notes="Sample inquiry for demonstration.",
                status="New",
            ),
            Inquiry(
                full_name="Demo Patient Two",
                phone="919876500002",
                email="demo2@example.com",
                whatsapp_enabled=True,
                treatment="Dental Implants",
                preferred_date=date.today() + timedelta(days=4),
                time_slot="12:00 PM - 01:00 PM",
                notes="Sample inquiry for demonstration.",
                status="Contacted",
                receptionist_notes="Demo follow-up note.",
            ),
            Inquiry(
                full_name="Demo Patient Three",
                phone="919876500003",
                whatsapp_enabled=False,
                treatment="Teeth Whitening",
                preferred_date=date.today() + timedelta(days=6),
                time_slot="03:00 PM - 04:00 PM",
                notes="Sample inquiry for demonstration.",
                status="Scheduled",
            ),
        ]
        db.add_all(samples)
        db.commit()
    finally:
        db.close()

@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    seed_database()
    yield

app = FastAPI(
    title=APP_NAME,
    description="Demo dental clinic appointment and inquiry API",
    version="1.0.0",
    lifespan=lifespan,
)

allowed_origins = [
    item.strip()
    for item in os.getenv(
        "FRONTEND_ORIGINS", "http://localhost:5173"
    ).split(",")
    if item.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

@app.get("/api/health")
def health_check():
    return {
        "success": True,
        "message": "Dental Clinic API is running",
        "application": APP_NAME,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }

@app.post("/api/auth/login", response_model=AdminLoginResponse)
def admin_login(credentials: AdminLogin):
    username_ok = hmac.compare_digest(
        credentials.username, ADMIN_USERNAME
    )
    password_ok = verify_admin_password(credentials.password)

    if not username_ok or not password_ok:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
        )

    return {
        "access_token": create_access_token(ADMIN_USERNAME),
        "token_type": "bearer",
        "expires_in": ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        "username": ADMIN_USERNAME,
    }

@app.get("/api/auth/me")
def admin_profile(current_admin: str = Depends(get_current_admin)):
    return {
        "authenticated": True,
        "username": current_admin,
        "role": "admin",
    }

@app.post(
    "/api/inquiries",
    response_model=InquiryResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_inquiry(
    inquiry_data: InquiryCreate,
    db: Session = Depends(get_db),
):
    inquiry = Inquiry(**inquiry_data.model_dump(), status="New")
    db.add(inquiry)
    db.commit()
    db.refresh(inquiry)
    return inquiry

@app.get("/api/inquiries", response_model=list[InquiryResponse])
def get_inquiries(
    status_filter: InquiryStatus | None = Query(default=None, alias="status"),
    search: str | None = Query(default=None, max_length=100),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=200),
    db: Session = Depends(get_db),
    current_admin: str = Depends(get_current_admin),
):
    query = db.query(Inquiry)
    if status_filter:
        query = query.filter(Inquiry.status == status_filter)
    if search and search.strip():
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Inquiry.full_name.ilike(term),
                Inquiry.phone.ilike(term),
                Inquiry.email.ilike(term),
                Inquiry.treatment.ilike(term),
            )
        )
    return (
        query.order_by(Inquiry.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

@app.get("/api/inquiries/{inquiry_id}", response_model=InquiryResponse)
def get_single_inquiry(
    inquiry_id: int,
    db: Session = Depends(get_db),
    current_admin: str = Depends(get_current_admin),
):
    inquiry = db.query(Inquiry).filter(Inquiry.id == inquiry_id).first()
    if inquiry is None:
        raise HTTPException(status_code=404, detail="Inquiry not found")
    return inquiry

@app.patch("/api/inquiries/{inquiry_id}", response_model=InquiryResponse)
def update_inquiry(
    inquiry_id: int,
    update_data: InquiryUpdate,
    db: Session = Depends(get_db),
    current_admin: str = Depends(get_current_admin),
):
    inquiry = db.query(Inquiry).filter(Inquiry.id == inquiry_id).first()
    if inquiry is None:
        raise HTTPException(status_code=404, detail="Inquiry not found")

    updates = update_data.model_dump(exclude_unset=True)
    if not updates:
        raise HTTPException(status_code=400, detail="No update fields provided")
    if "status" in updates and updates["status"] is None:
        raise HTTPException(status_code=422, detail="Status cannot be null")

    for field, value in updates.items():
        setattr(inquiry, field, value)
    db.commit()
    db.refresh(inquiry)
    return inquiry

@app.delete("/api/inquiries/{inquiry_id}")
def delete_inquiry(
    inquiry_id: int,
    db: Session = Depends(get_db),
    current_admin: str = Depends(get_current_admin),
):
    inquiry = db.query(Inquiry).filter(Inquiry.id == inquiry_id).first()
    if inquiry is None:
        raise HTTPException(status_code=404, detail="Inquiry not found")
    db.delete(inquiry)
    db.commit()
    return {
        "success": True,
        "message": "Inquiry deleted successfully",
        "deleted_id": inquiry_id,
    }