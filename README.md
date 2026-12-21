# Shraddha Dental Clinic – Dental Clinic Management Website

A full-stack dental clinic website built to provide patients with an easy way to explore dental treatments, submit appointment inquiries, and allow clinic administrators to manage patient requests through a secure dashboard.

## Project Overview

**Shraddha Dental Clinic** is a full-stack web application developed using React and Python FastAPI. It combines a responsive dental clinic website with an administrator dashboard and a database-backed appointment inquiry management system.

The application allows patients to submit appointment requests online, while administrators can securely access, search, filter, update, and manage those inquiries.

## Features

### Patient Website
- Responsive homepage design.
- Dental clinic information and introduction.
- Dental treatment and service sections.
- Dentist information.
- Image gallery.
- Contact information.
- Online appointment inquiry form.

### Admin Dashboard
- Secure administrator login.
- JWT-based authentication.
- View appointment inquiries.
- Search inquiries by patient information.
- Filter inquiries by status.
- View individual inquiry details.
- Update appointment status.
- Add receptionist notes.
- Delete appointment inquiries.
- Logout functionality.

### Backend and Security
- REST API using FastAPI.
- SQLite database integration.
- SQLAlchemy database operations.
- Password hashing.
- JWT authentication.
- Input validation using Pydantic.
- Protected administrator endpoints.
- Environment-based configuration.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | CSS, Tailwind CSS |
| Backend | Python, FastAPI |
| Database | SQLite |
| ORM | SQLAlchemy |
| Authentication | JWT |
| Password Security | PBKDF2-HMAC-SHA256 |
| Validation | Pydantic |
| API Testing | Playwright |
| Version Control | Git and GitHub |

## Project Structure

```text
Dental-Site/
│
├── backend/
│   ├── app/
│   ├── venv/
│   ├── .env
│   ├── .env.example
│   ├── database.py
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── admin/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── tests/
│   │   ├── homepage.spec.js
│   │   └── integration.spec.js
│   ├── playwright.config.js
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

Install the following:

- Python 3.11 or later
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Dental-Site
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file using `.env.example` as a reference.

Configure your own secure credentials and secret key. Never publish the real `.env` file.

Start the backend:

```bash
uvicorn main:app --reload
```

Backend address:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

Frontend address:

```text
http://localhost:5173
```

## API Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/health` | Backend health check | Public |
| POST | `/api/auth/login` | Administrator login | Public |
| GET | `/api/auth/me` | Get authenticated admin | Protected |
| POST | `/api/inquiries` | Submit appointment inquiry | Public |
| GET | `/api/inquiries` | Retrieve inquiries | Protected |
| GET | `/api/inquiries/{id}` | Retrieve inquiry details | Protected |
| PATCH | `/api/inquiries/{id}` | Update inquiry | Protected |
| DELETE | `/api/inquiries/{id}` | Delete inquiry | Protected |

Protected endpoints require a valid JWT bearer token.

## Automated Testing

Playwright is used for automated website and backend integration testing.

The current test suite contains:

| Test Suite | Tests | Result |
|---|---:|---|
| Homepage tests | 10 | Passed |
| Integration tests | 15 | Passed |
| **Total** | **25** | **25 Passed** |

### Run Automated Tests

From the frontend directory:

```bash
npx playwright test
```

Run tests with a visible browser:

```bash
npx playwright test --headed
```

The backend and frontend servers must be running before executing the integration suite. Set the `ADMIN_USERNAME` and `ADMIN_PASSWORD` environment variables in the terminal for the integration tests.

## Security Considerations

- Keep real credentials inside environment variables.
- Never commit `.env` files.
- Do not publish databases containing real patient information.
- Use strong administrator passwords.
- Protect administrator routes with JWT authentication.
- Configure HTTPS and production CORS before deployment.
- Review all files before making the repository public.

## Future Enhancements

- Online appointment booking confirmation.
- Automated WhatsApp appointment notifications.
- Email notifications.
- Patient registration and profiles.
- Appointment calendar.
- Advanced analytics and reporting.
- Production deployment and custom domain integration.

## Project Purpose

This project demonstrates the development of a full-stack web application with frontend development, REST API integration, database management, administrator authentication, and automated testing.

## Author

**Developed as a full-stack web development project.**

---

**Project:** Shraddha Dental Clinic  
**Category:** Full-Stack Web Application  
**Status:** Development and testing completed; security review and deployment preparation in progress.
