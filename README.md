# MediSlot – Clinic Appointment Booking System

MediSlot is a clinic appointment booking system with a React frontend and an Express API backed by MongoDB. Patients can register, sign in, browse doctors, and manage appointments; doctor appointment-list data remains a future integration.

## Tech stack

- **Frontend:** React 19, Vite, React Router
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Authentication:** JWT and bcrypt
- **Caching and reminders:** NodeCache and Node.js EventEmitter

## Project structure

```text
.
├── .env.example
├── .gitignore
├── README.md
├── backend/
│   ├── controllers/
│   │   ├── appointmentController.js
│   │   ├── authController.js
│   │   └── doctorController.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── notFound.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── scripts/
│   │   └── seedDoctors.js
│   ├── utils/
│   │   └── doctorCache.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/
    ├── public/
    ├── src/
    │   ├── assets/
    │   ├── api/
    │   ├── components/
    │   ├── context/
    │   ├── pages/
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
cp ../.env.example .env
```

Set `MONGO_URI` in `backend/.env` to your MongoDB connection string and replace the `JWT_SECRET` placeholder with a private secret. `PORT` is optional and defaults to `7001`. The root `.env.example` contains variable names and placeholders only; `backend/.env.example` is also available as a backend-local template. Keep `.env` private; the root `.gitignore` excludes `.env` files and `node_modules`.

For the database, start your local MongoDB service using the instructions for your operating system, or make sure your MongoDB Atlas cluster is available and the connection string is correct. The backend connects to MongoDB before it starts listening.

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

Start the frontend from `frontend/` in a separate terminal:

```bash
npm run dev
```

By default, the backend is at `http://localhost:7001` and the Vite frontend is at `http://localhost:5173` (Vite may select another port if that port is busy). The API base URL is `http://localhost:7001/api/v1`.

To insert the sample doctors, make sure MongoDB is available and your backend `.env` is configured, then run from `backend/`:

```bash
npm run seed
```

## API endpoints

### Implemented

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/v1/health` | Public | Confirms the API is running |
| `POST` | `/api/v1/auth/register` | Public | Register a patient |
| `POST` | `/api/v1/auth/login` | Public | Log in and receive a JWT |
| `GET` | `/api/v1/doctors` | Public | List doctors |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Update a doctor |
| `POST` | `/api/v1/appointments` | Patient | Book an appointment |
| `GET` | `/api/v1/appointments/my` | Patient | List the signed-in patient's appointments |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Patient (owner) | Cancel a booked appointment |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Advance appointment status |

### Authentication and response codes

Registration always creates a `patient` account and hashes its password with bcrypt. Login returns a one-hour JWT containing the user ID and role. The frontend stores the returned user and token in localStorage; protected requests send `Authorization: Bearer <token>`. `authGuard` verifies the token and `authorize` checks the role.

Successful registration and booking return **201 Created**; login and successful reads/updates return **200 OK**. Invalid input returns **400**, missing or invalid authentication returns **401**, role/ownership failures return **403**, unknown routes or records return **404**, and duplicate email or an already-booked slot returns **409 Conflict**. Unexpected server errors return **500** with a JSON error message.

## REST maturity level

**Richardson Maturity Model: Level 2.** The API exposes resources through URLs and uses HTTP methods and status codes to represent operations and outcomes.
Responses use JSON, but the API does not provide hypermedia links to guide clients through next actions, so it does not reach Level 3.

## Doctor API caching

`GET /api/v1/doctors` caches its response in a shared NodeCache instance with a 60-second standard TTL. The response JSON stays the same and includes an `X-Cache` response header: `MISS` means the list was loaded from MongoDB, while `HIT` means the cached list was returned. A successful `PATCH /api/v1/doctors/:id` invalidates the doctor-list entry, so the next GET is a `MISS`. Doctor update responses are not cached.

### Measuring response time with Postman

Send `GET http://localhost:7001/api/v1/doctors` in Postman. Record the `Time` shown in the response pane and the `X-Cache` response header. To collect three MISS/HIT pairs, let the cache expire (60 seconds) or perform a successful doctor update before each MISS, then repeat the GET immediately for its HIT.

| Request | Expected `X-Cache` | Postman response time (ms) |
| --- | --- | --- |
| MISS 1 | MISS | TBD |
| HIT 1 | HIT | TBD |
| MISS 2 | MISS | TBD |
| HIT 2 | HIT | TBD |
| MISS 3 | MISS | TBD |
| HIT 3 | HIT | TBD |

Calculate each average separately: **average MISS** = the sum of the three MISS times divided by 3; **average HIT** = the sum of the three HIT times divided by 3. HITs are generally expected to be faster because they avoid a MongoDB query, but actual timings depend on database, network, and machine conditions.

## Lazy-loading and bundle-size evidence

From `frontend/`, run `npm run build`. Vite prints each JavaScript asset and its gzip size. Record the initial `index-*.js` entry size and the separate `DoctorPanel-*.js` chunk size; the Doctor Panel chunk is downloaded only when its route is opened.

For a before/after comparison, build the pre-lazy-loading version (or a temporary copy with a normal static `DoctorPanel` import instead of `React.lazy` and `Suspense`) and record its initial entry gzip size. Then build the current lazy-loaded version and compare the two initial entry sizes; do not count the deferred Doctor Panel chunk as part of the initial page download. Keep the temporary baseline change out of the submitted source.

To capture lazy-loading evidence, run the frontend and backend, log in, open browser DevTools **Network**, select **Slow 3G**, and enable **Disable cache**. Load a route other than Doctor Panel and capture the initial requests; then open Doctor Panel and capture the separate `DoctorPanel-*.js` request. Do not claim a speed improvement without recording the actual comparison.

| Measurement (gzip) | Before lazy loading | After lazy loading |
| --- | --- | --- |
| Initial JavaScript entry | TBD — measure static-import baseline | TBD — record current `index-*.js` |
| Doctor Panel code | Included in initial bundle | TBD — record deferred `DoctorPanel-*.js` chunk |

## Appointment reminder events

After an appointment is saved successfully, the booking controller emits `appointment-booked` with its appointment number, doctor name, date, and time slot. A listener registered once during server startup simulates an SMS reminder with a two-second delay and logs start and completion timestamps. The event listener runs asynchronously; the API does not wait for the reminder and can return HTTP 201 immediately. This is a simulation and does not send a real SMS.

## Scaling analysis

- With three backend instances, each process has its own in-memory NodeCache. A doctor update handled by one instance invalidates only that instance's cache, so the other instances can serve stale data until their TTLs expire.
- Each local EventEmitter listener runs only in the process that emitted the event. A reminder event emitted on one instance is not automatically delivered to listeners on the other two.
- Booking uses a check-then-create flow, so two simultaneous requests reaching different instances can both see an open slot and create appointments.
- A shared Redis cache can coordinate cache entries and invalidation; a distributed message queue can deliver reminders to workers; a database-level unique or atomic booking rule can prevent competing slot reservations.

## Features

### Implemented

- React and Vite frontend project initialized
- Express backend with JSON parsing and CORS enabled
- MongoDB connection through Mongoose
- Patient registration and login with JWT authentication
- User, Doctor, and Appointment models
- Doctor seed script that avoids adding the same seed doctors again
- Doctor listing and doctor detail updates
- Doctor-list caching with 60-second expiry and update invalidation
- Appointment booking, listing, cancellation, and status progression
- Asynchronous appointment reminder simulation using EventEmitter
- Doctor Panel is currently a local demo because there is no doctor-specific appointment-list API.
- API health endpoint, request logging, and centralized error responses

### Upcoming

- Real SMS delivery through a messaging provider

## Submission checklist

### Evidence screenshots to capture

- [ ] Registration or login result in the frontend (do not expose passwords or tokens).
- [ ] Booking form showing a server-loaded doctor, the estimated fee, and a successful booking number.
- [ ] My Appointments showing fetched records, filters, and a successful cancellation.
- [ ] Postman doctor-list responses showing `X-Cache: MISS` and `HIT`, with measured response times.
- [ ] Postman doctor update followed by a doctor-list `MISS`.
- [ ] Terminal output showing the request log and the later reminder-completion log.
- [ ] DevTools Network captures for the initial bundle and the deferred Doctor Panel chunk under Slow 3G.

### GitHub and final submission

Public GitHub repository: [AnxhDarji/itue301-exam-24ce022-A1-](https://github.com/AnxhDarji/itue301-exam-24ce022-A1-). Confirm the repository visibility meets your instructor's requirements.

Before submitting, commit and push the finished work to the branch required by your instructor, confirm the repository contains no `.env` file or `node_modules`, and submit the repository URL plus the requested evidence through your course's submission process. Fill the cache timing table only with measurements you actually record.
