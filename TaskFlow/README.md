# TaskFlow

A full-stack Task Management Application built with **React + Vite + Tailwind CSS** on the frontend and **Python + FastAPI + SQLAlchemy + PostgreSQL** on the backend.

---

## Project Structure

```
TaskFlow/
├── frontend/          # React + Vite + Tailwind CSS + Axios
│   ├── src/
│   │   ├── api/
│   │   │   └── tasks.js          # Axios API calls
│   │   ├── components/
│   │   │   ├── StatCard.jsx      # Dashboard stat card
│   │   │   ├── TaskModal.jsx     # Create/Edit task modal
│   │   │   └── TaskTable.jsx     # Task list table
│   │   ├── App.jsx               # Root application component
│   │   ├── main.jsx              # React entry point
│   │   └── index.css             # Tailwind CSS imports
│   ├── .env                      # Frontend environment variables
│   ├── .env.example
│   ├── vite.config.js
│   └── package.json
├── backend/           # Python + FastAPI + SQLAlchemy
│   ├── app/
│   │   ├── routers/
│   │   │   └── tasks.py          # Task CRUD endpoints
│   │   ├── config.py             # Pydantic settings
│   │   ├── database.py           # SQLAlchemy engine & session
│   │   ├── models.py             # ORM models
│   │   └── schemas.py            # Pydantic request/response schemas
│   ├── main.py                   # FastAPI app entry point
│   ├── requirements.txt
│   ├── .env                      # Backend environment variables
│   └── .env.example
└── README.md
```

---

## Prerequisites

- **Node.js** 18+
- **Python** 3.11+
- **PostgreSQL** 14+

---

## Database Setup

1. Start PostgreSQL and create the database:

```sql
CREATE DATABASE taskflow;
```

2. The application tables are created automatically when the backend starts (SQLAlchemy `create_all`).

---

## Backend Setup

```bash
# Navigate to backend directory
cd TaskFlow/backend

# Create a virtual environment
python -m venv venv

# Activate it
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
# Edit .env to match your PostgreSQL credentials
# Default: DATABASE_URL=postgresql://postgres:password@localhost:5432/taskflow

# Start the development server
uvicorn main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`.  
Interactive docs: `http://localhost:8000/docs`

---

## Frontend Setup

```bash
# Navigate to frontend directory
cd TaskFlow/frontend

# Install dependencies (already done if following setup order)
npm install

# Configure environment
# Edit .env — default points to http://localhost:8000

# Start the development server
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## API Endpoints

| Method | Endpoint              | Description                        |
|--------|-----------------------|------------------------------------|
| GET    | `/`                   | Health check — API info            |
| GET    | `/health`             | Health status                      |
| GET    | `/api/tasks/`         | List all tasks (newest first)      |
| POST   | `/api/tasks/`         | Create a new task                  |
| GET    | `/api/tasks/stats`    | Dashboard counts by status         |
| GET    | `/api/tasks/{id}`     | Get a single task by ID            |
| PUT    | `/api/tasks/{id}`     | Update a task (partial update OK)  |
| DELETE | `/api/tasks/{id}`     | Delete a task                      |

---

## Environment Variables

### Backend — `backend/.env`

| Variable       | Description                          | Default                                              |
|----------------|--------------------------------------|------------------------------------------------------|
| `DATABASE_URL` | PostgreSQL connection string         | `postgresql://postgres:password@localhost:5432/taskflow` |

### Frontend — `frontend/.env`

| Variable        | Description                 | Default                  |
|-----------------|-----------------------------|--------------------------|
| `VITE_API_URL`  | Base URL of the FastAPI backend | `http://localhost:8000` |

---

## Features

- **Dashboard stats** — live counts of total, pending, in-progress, and completed tasks
- **Create tasks** — title, description, status, priority, and optional due date
- **Edit tasks** — update any field via modal
- **Delete tasks** — with confirmation prompt
- **Inline status change** — change status directly in the task table
- **Filter by status** — All / Pending / In Progress / Completed
- **Error banner** — shown when backend is unreachable

---

## Task Fields

| Field         | Type     | Values                              |
|---------------|----------|-------------------------------------|
| `title`       | string   | Required                            |
| `description` | string   | Optional                            |
| `status`      | enum     | `pending`, `in_progress`, `completed` |
| `priority`    | enum     | `low`, `medium`, `high`             |
| `due_date`    | datetime | Optional (ISO 8601)                 |
| `created_at`  | datetime | Auto-set by database                |
| `updated_at`  | datetime | Auto-updated on change              |
