# Student Attendance System (ESP32 + Web Dashboard)

Single source guide for this project.

## What This Project Includes
- ESP32 sketch files for fingerprint attendance flow.
- Node.js + Express + MongoDB backend API.
- React + Vite frontend dashboard.

## Folder Structure
- `backend/` - API server, MongoDB models, routes, seed scripts.
- `frontend/` - React dashboard UI.
- `*.ino` files in root - ESP32 firmware variants.
- `DIAGNOSTIC.bat` and `setup.bat` - optional helper scripts.

## Prerequisites
- Node.js 18+ (recommended)
- MongoDB running locally or a MongoDB Atlas URI
- npm

## 1) Backend Setup
Open terminal in `backend/`:

```bash
npm install
```

Create `backend/.env` with:

```env
MONGO_URI=mongodb://127.0.0.1:27017/attendance_system
PORT=3000
SEED_DB=false
```

Start backend:

```bash
npm run dev
```

Health check:
- `http://127.0.0.1:3000/api/health`

## 2) Frontend Setup
Open terminal in `frontend/`:

```bash
npm install
```

Create `frontend/.env` with:

```env
VITE_API_URL=http://127.0.0.1:3000/api
```

Start frontend:

```bash
npm run dev
```

Open:
- `http://localhost:5173`

## Important Port Note
By default:
- Backend server code falls back to `8080`.
- Frontend axios defaults to `http://127.0.0.1:3000/api`.

To avoid connection errors, keep both aligned. Easiest path is:
- Set `PORT=3000` in `backend/.env` (as shown above), and
- Keep frontend `VITE_API_URL` at `http://127.0.0.1:3000/api`.

## Common Commands
From `backend/`:

```bash
npm run dev
npm run seed
npm run delete-today
```

From `frontend/`:

```bash
npm run dev
npm run build
npm run preview
```

## Troubleshooting
- If backend says `EADDRINUSE`, the port is already occupied. Stop old process or change `PORT`.
- If frontend shows network/connection refused, check:
  - backend is running,
  - `VITE_API_URL` matches backend port,
  - MongoDB is reachable.
- If API routes return 404, verify path prefix is `/api/...`.

## Minimal Run Checklist
1. Start MongoDB.
2. Run backend (`npm run dev`) in `backend/`.
3. Run frontend (`npm run dev`) in `frontend/`.
4. Open `http://localhost:5173`.
