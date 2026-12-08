# SwiftParcel — Courier Booking & Tracking System (ITUE301 Set A)

## 1. Project Overview & Features

SwiftParcel is a full-stack courier booking and tracking platform built for the **ITUE301 Open-Book Practical Examination (Set A)**.

- **Customer Features**: Registration, JWT login, live fare estimation (`₹50 + ₹20 × weightKg`, `1.5×` for express), parcel booking against operational hubs, parcel tracking with status filters, and cancellation of `booked` parcels.
- **Agent Features**: Lazy-loaded Agent Operations Panel (`/agent`), hub availability toggling (`isOperational`), parcel lookup by Tracking ID, and enforced forward status transitions (`booked` → `in-transit` → `out-for-delivery` → `delivered`).
- **Performance & Async Architecture**: 60-second in-memory `node-cache` on `GET /api/v1/hubs` (`X-Cache: MISS`/`HIT`) with automatic invalidation on `PATCH /api/v1/hubs/:id`, plus non-blocking `EventEmitter` SMS notification simulation on `POST /api/v1/parcels`.

---

## 2. Technology Stack

- **Frontend**: React `^19.0.0`, Vite `^6.2.0`, React Router DOM `^7.5.0`, Lucide React `^0.511.0`, Standard CSS (Terracotta + Cream theme)
- **Backend**: Node.js, Express `^4.21.2`, Mongoose `^8.12.1`, JSON Web Token (`jsonwebtoken ^9.0.2`), `bcryptjs ^2.4.3`, `node-cache`, `cors ^2.8.5`, `dotenv ^16.4.7`
- **Database**: MongoDB Atlas (`swiftparcel` database; `Customer`, `Hub`, and `Parcel` collections)

---

## 3. Project Folder Structure

```text
E:\itue301-exam-24DCS132-C
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/jwt.js
│       ├── controllers/ (authController.js, hubController.js, parcelController.js)
│       ├── events/parcelEvents.js
│       ├── listeners/notificationListener.js
│       ├── middleware/ (authGuard.js, authorize.js, errorHandler.js, requestLogger.js, validateParcel.js)
│       ├── models/ (User.js -> Customer, Hub.js -> Hub, Parcel.js -> Parcel)
│       ├── routes/ (authRoutes.js, hubRoutes.js, parcelRoutes.js)
│       └── seed/ (seedHubs.js, seedAgent.js)
├── frontend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── index.css
│       ├── components/ (NavBar.jsx, ParcelCard.jsx, ProtectedRoute.jsx)
│       ├── context/AuthContext.jsx
│       ├── pages/ (LoginPage.jsx, BookParcelPage.jsx, MyParcelsPage.jsx, AgentPanel.jsx)
│       └── services/api.js
├── evidence/
│   └── 24DCS132_SetA_Report.md
└── README.md
```

---

## 4. Prerequisites & Installation

- Node.js v18+ and npm v9+
- MongoDB Atlas cluster (or local MongoDB)

```powershell
# Backend dependencies
cd backend
npm install

# Frontend dependencies
cd ..\frontend
npm install
```

---

## 5. Run Commands

```powershell
# Terminal 1 — Backend (http://localhost:5000)
cd backend
npm run seed:hubs
node src/seed/seedAgent.js   # Optional dev agent: agent@swiftparcel.in / AgentPassword123
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd frontend
npm run dev
```

---

## 6. Environment Configuration

- **`backend/.env.example`**: `PORT`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `FRONTEND_URL`, `NODE_ENV`
- **`frontend/.env.example`**: `VITE_API_BASE_URL=http://localhost:5000/api/v1`

Copy `.env.example` to `.env` in both `backend/` and `frontend/` and set your local `MONGODB_URI` in `backend/.env`. Real `.env` files are excluded via `.gitignore`.

---

## 7. API Endpoints (`/api/v1`)

| Method | Endpoint | Auth / Role | Purpose |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register customer (`customer` role enforced) |
| `POST` | `/auth/login` | Public | Verify password, issue JWT (`id`, `role`) |
| `GET` | `/hubs` | Public | List hubs (`X-Cache: MISS` / `HIT`) |
| `PATCH` | `/hubs/:id` | `agent` | Update hub & invalidate `hubs:all` cache |
| `GET` | `/parcels` | `agent` | List all parcels for Agent Panel |
| `POST` | `/parcels` | `customer` | Book parcel (server-calculated charge) |
| `GET` | `/parcels/my` | `customer` | List authenticated customer's parcels |
| `PATCH` | `/parcels/:id/cancel` | `customer` (owner) | Cancel a `booked` parcel |
| `PATCH` | `/parcels/:id/status` | `agent` | Advance parcel status forward |

---

## 8. Hub Caching (`node-cache`) & Postman Measurement Instructions

`GET /api/v1/hubs` caches the MongoDB query result under key `hubs:all` with a **60-second TTL**, setting `X-Cache: MISS` on database reads and `X-Cache: HIT` on cached reads. `PATCH /api/v1/hubs/:id` deletes `hubs:all` so the next `GET` fetches fresh data.

**To measure in Postman**:
1. Send `GET http://localhost:5000/api/v1/hubs` and record the `X-Cache` response header (`MISS`) and response time.
2. Immediately send `GET http://localhost:5000/api/v1/hubs` again (within 60s) and record `X-Cache` (`HIT`) and response time.

---

## 9. Non-Blocking Parcel Notifications (`EventEmitter`)

`POST /api/v1/parcels` emits `parcel-booked` on the shared `ParcelEventEmitter` instance (`backend/src/events/parcelEvents.js`) after saving to MongoDB, without awaiting the listener. `backend/src/listeners/notificationListener.js` logs `[NOTIFY] start`, simulates a 2-second SMS delay, and logs `[NOTIFY] done`, catching any listener errors so the `201` response is never delayed or failed.

---

## 10. Richardson Maturity Model

This API implements **Richardson Maturity Model Level 2** by modeling distinct resources (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and using standard HTTP methods (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`).
It does not implement hypermedia controls (HATEOAS / Level 3), keeping client-server contracts predictable.

---

## 11. Frontend Production Bundle (`npm run build`)

| Bundle Asset | Size | Gzip |
| --- | --- | --- |
| `dist/index.html` | `0.74 kB` | `0.43 kB` |
| `dist/assets/index-Bo_WDq5s.css` | `14.88 kB` | `3.31 kB` |
| `dist/assets/AgentPanel-DNAV7c_2.js` (lazy chunk) | `8.57 kB` | `2.88 kB` |
| `dist/assets/index-DFDaFb4M.js` (main bundle) | `298.22 kB` | `92.63 kB` |

---

## 12. Measured Cache Timing (`GET /api/v1/hubs`)

| Run | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | 162.3 | 1.6 |
| 2 | 410.8 | 1.2 |
| 3 | 63.0 | 0.8 |
| **Average** | **212.0 ms** | **1.2 ms** |

---

## 13. Scaling Analysis

- **Frontend Deployment**: Static Vite bundle (`frontend/dist`) can be served from any CDN/static host.
- **Backend Horizontal Scaling**: Across 3 load-balanced instances, in-memory `node-cache` becomes inconsistent (invalidations on one instance do not clear the other two) and in-process `EventEmitter` loses events on restart; replace `node-cache` with **Redis** and `EventEmitter` with **BullMQ / RabbitMQ / Kafka** to keep API instances stateless.
- **Database Indexes**: `Parcel` includes a compound index `{ customerId: 1, createdAt: -1 }` for fast `GET /api/v1/parcels/my` queries and unique indexes on `Customer.email` and `Parcel.trackingId`.
