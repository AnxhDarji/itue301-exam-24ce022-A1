# MediSlot – Clinic Appointment Booking System

MediSlot is a clinic appointment booking project. The frontend and backend foundations are in place; appointment workflows and other application features are planned for future development.

## Tech stack

- **Frontend:** React 19, Vite, React Router
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Planned:** JWT and bcrypt authentication, NodeCache API caching, and EventEmitter-based appointment reminders

## Project structure

```text
.
├── backend/
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── scripts/
│   │   └── seedDoctors.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/
    ├── public/
    ├── src/
    │   ├── assets/
    │   ├── App.jsx
    │   └── main.jsx
    └── package.json
```

## Prerequisites

- Node.js 20.19+ or 22.12+, with npm
- A MongoDB connection string (local MongoDB or MongoDB Atlas)

## Installation and setup

### Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` and set `MONGO_URI` to your MongoDB connection string. `PORT` defaults to `7001` in the current server setup.

### Frontend

In a separate terminal:

```bash
cd frontend
npm install
```

## Run the project

Start the backend from `backend/`:

```bash
npm run dev
```

Start the frontend from `frontend/`:

```bash
npm run dev
```

To insert the sample doctors, make sure MongoDB is available and your backend `.env` is configured, then run from `backend/`:

```bash
npm run seed
```

## API endpoints

### Implemented

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/v1/health` | Confirms the API is running |

No appointment, authentication, or other business API routes are implemented yet. Planned endpoints will be documented here when they are added.

## Features

### Implemented

- React and Vite frontend project initialized
- Express backend with JSON parsing and CORS enabled
- MongoDB connection through Mongoose
- User, Doctor, and Appointment models
- Doctor seed script that avoids adding the same seed doctors again
- API health endpoint

### Upcoming

- User authentication using JWT and bcrypt
- Appointment booking and related workflows
- API response caching with NodeCache
- Appointment reminders using Node.js EventEmitter
