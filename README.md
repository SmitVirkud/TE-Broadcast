# TE Broadcast — Vidyalankar Polytechnic dashboards

Responsive web app with Student, Teacher, Parent, HOD, Principal, and Office dashboards powered by **MongoDB**, **Express**, **JWT authentication**, **GridFS file storage**, and **real-time Server-Sent Events (SSE)**.

## Architecture

- **Frontend (`src/`)**: React 19 + TypeScript + Vite + Tailwind CSS v4. Connects to the API via `VITE_API_URL` (or Vite's `/api` dev proxy in local dev).
- **Backend (`server/`)**: Express + Mongoose + bcryptjs + JWT + Multer/GridFS + SSE broadcaster (`GET /api/events`). Automatically watches MongoDB Change Streams when connected to MongoDB Atlas / a replica set, and broadcasts on every API write so standalone local MongoDB also updates live.

## Quick start (local)

Node.js 20+ and a running MongoDB instance (local MongoDB or MongoDB Atlas) are required.

### 1. Install dependencies

```bash
npm install
npm --prefix server install
```

### 2. Configure environment variables

Copy the example env files:

```bash
cp server/.env.example server/.env
cp .env.example .env
```

Edit `server/.env` and set your MongoDB connection string (`MONGODB_URI`) and a strong `JWT_SECRET`:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/te_broadcast
PORT=4000
JWT_SECRET=your-long-random-secret
CORS_ORIGIN=http://localhost:5173,https://smitvirkud.github.io
ENABLE_CHANGE_STREAMS=true
```

### 3. Seed MongoDB with initial data

```bash
npm run seed
```

To wipe and re-seed from scratch:

```bash
npm --prefix server run seed -- --reset
```

Seeded login accounts (also shown with a quick-fill button on each portal's login screen):

| Portal | User ID | Password |
| --- | --- | --- |
| Student | `VP-240184` | `student123` |
| Faculty | `FAC-101` | `teacher123` |
| Parent | `PAR-240184` | `parent123` |
| HOD | `HOD-101` | `hod12345` |
| Principal | `PRN-101` | `principal123` |
| Office | `OFF-101` | `office123` |

### 4. Run backend and frontend

Open two terminals:

```bash
# Terminal 1 — Express API + SSE + MongoDB
npm run dev:server

# Terminal 2 — Vite React frontend
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173/TE-Broadcast/`). Vite proxies `/api` requests to `http://localhost:4000` automatically.

## Production deployment

GitHub Pages only hosts static frontend files, so deploy the two parts separately:

1. **Database**: Create a free MongoDB Atlas cluster and copy its connection string (`mongodb+srv://...`).
2. **Backend (`server/`)**: Deploy the `server/` directory to a Node host (e.g., Render, Railway, Fly.io) with:
   - Build command: `npm install && npm run build`
   - Start command: `npm start`
   - Env vars: `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN=https://<your-username>.github.io`, `NODE_ENV=production`
   - Run `npm run seed` once against the Atlas URI to create initial users and data.
3. **Frontend (GitHub Pages)**: Set `VITE_API_URL=https://<your-backend-url>` when building (for example, as a GitHub Actions repository variable/secret in `.github/workflows/deploy.yml`).

## Production build (local check)

```bash
npm run build
npm run build:server
```
