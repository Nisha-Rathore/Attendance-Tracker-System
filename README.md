# Attendance Tracker System

A production-style full-stack attendance tracker with JWT auth, role-based access, geolocation clock in/out, realtime updates, history, and CSV/PDF exports.

## Stack
- Frontend: React + Vite, Tailwind CSS, Framer Motion, Axios, React Router, Socket.IO client
- Backend: Node.js + Express, MongoDB + Mongoose, JWT, Socket.IO, json2csv, PDFKit

## Structure
- `frontend/` React app
- `backend/` Express API + Socket server

## Local Development

### 1) Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

### 2) Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Backend runs at `http://localhost:5000`.
Frontend runs at `http://localhost:5173`.

## Default Roles
Users can register as `employee` or `manager`.

## API Routes
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/attendance`
- `POST /api/attendance/clockin`
- `POST /api/attendance/clockout`
- `GET /api/attendance/history`
- `GET /api/requests/my`
- `POST /api/requests`
- `GET /api/manager/dashboard`
- `GET /api/manager/requests`
- `PATCH /api/manager/requests/:requestId`
- `GET /api/export/csv`
- `GET /api/export/pdf`

## Deployment
- Add production env vars in backend/frontend
- Build frontend with `npm run build`
- Start backend with `npm start`
- Optional Docker compose provided
