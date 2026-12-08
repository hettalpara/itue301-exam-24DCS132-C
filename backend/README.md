# SwiftParcel Backend REST API

Express.js + MongoDB REST API for the SwiftParcel Courier Booking & Tracking System.

## Prerequisites

- Node.js v18+ (tested on Node v24)
- npm v9+
- MongoDB running locally (default: `mongodb://127.0.0.1:27017/swiftparcel`) or a MongoDB Atlas URI

## Installation & Environment Setup

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Required variables in `.env`:
- `PORT=5000`
- `MONGODB_URI=mongodb://127.0.0.1:27017/swiftparcel`
- `JWT_SECRET=replace_with_a_long_random_secret`
- `JWT_EXPIRES_IN=1h`
- `FRONTEND_URL=http://localhost:5173`

## Seed Initial Hubs

Run the idempotent hub seed script (inserts 3 sample hubs, including 1 non-operational hub, without duplicating existing records):

```powershell
npm run seed:hubs
```

## Start the Server

```powershell
# Development (with nodemon auto-reload)
npm run dev

# Production
npm start
```

## Mongoose Schemas

- **User (`User.js`)**: `name`, `email` (unique, lowercase), `passwordHash` (`select: false`), `phone`, `role` (`customer` | `agent` | `admin`, default `customer`).
- **Hub (`Hub.js`)**: `name`, `city`, `pincode` (6-digit string), `isOperational` (default `true`), timestamps.
- **Parcel (`Parcel.js`)**: `trackingId` (unique), `customerId` (ref `User`), `originHubId` (ref `Hub`), `destinationCity`, `weightKg` (`0.1–30`), `serviceType` (`standard` | `express`), `charge`, `status` (`booked`, `in-transit`, `out-for-delivery`, `delivered`, `cancelled`), timestamps, and compound index `{ customerId: 1, createdAt: -1 }`.

## Charge Formula & Status Transitions

- **Server-side Charge Formula**:
  `charge = Math.round((50 + 20 * weightKg) * multiplier)`
  where `multiplier` is `1` for `standard` and `1.5` for `express` (e.g., 2 kg express = `₹135`).
- **Allowed Forward Transitions (Agent Only)**:
  - `booked` → `in-transit`
  - `in-transit` → `out-for-delivery`
  - `out-for-delivery` → `delivered`
  Skipped, backward, or terminal-state transitions are rejected with HTTP `400`.
- **Customer Cancellation**:
  Only parcels in `booked` status belonging to the authenticated customer can be cancelled (`PATCH /api/v1/parcels/:id/cancel`).

## API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register a new customer |
| `POST` | `/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/hubs` | Public | List all hubs with operational status |
| `PATCH` | `/hubs/:id` | Agent | Update hub details / `isOperational` |
| `POST` | `/parcels` | Customer | Book a new parcel (server-calculated charge) |
| `GET` | `/parcels/my` | Customer | List authenticated customer's parcels (newest first) |
| `PATCH` | `/parcels/:id/cancel` | Customer (owner) | Cancel a `booked` parcel |
| `PATCH` | `/parcels/:id/status` | Agent | Advance parcel status forward |

## Example Requests

```powershell
# List hubs
curl http://localhost:5000/api/v1/hubs

# Book a parcel (Customer JWT)
curl -X POST http://localhost:5000/api/v1/parcels `
  -H "Authorization: Bearer <CUSTOMER_JWT>" `
  -H "Content-Type: application/json" `
  -d '{"originHubId":"<HUB_ID>","destinationCity":"Bengaluru","weightKg":2,"serviceType":"express"}'

# Advance parcel status (Agent JWT)
curl -X PATCH http://localhost:5000/api/v1/parcels/<PARCEL_ID>/status `
  -H "Authorization: Bearer <AGENT_JWT>" `
  -H "Content-Type: application/json" `
  -d '{"status":"in-transit"}'
```

## Richardson Maturity Model

This API implements **Richardson Maturity Model Level 2** by modeling distinct resources (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and using standard HTTP methods (`GET`, `POST`, `PATCH`) with meaningful HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`).
It does not yet use hypermedia links (HATEOAS / Level 3), keeping client-server contracts clean and predictable.

## Task 5: Caching & Event-Driven Evidence

### `GET /api/v1/hubs` Cache Performance (`node-cache`, TTL 60s)

| Run | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | 162.3 | 1.6 |
| 2 | 410.8 | 1.2 |
| 3 | 63.0 | 0.8 |
| **Average** | **212.0 ms** | **1.2 ms** |

Serving hubs from in-memory `node-cache` eliminates the MongoDB Atlas round-trip, reducing average response time from `212.0 ms` to `1.2 ms` (~177× faster).

### Scaling Analysis (3 Load-Balanced Instances)

When running 3 backend instances behind a load balancer, in-memory `node-cache` becomes inconsistent because each instance holds its own isolated cache, so `PATCH /api/v1/hubs/:id` on one instance will not invalidate stale data on the other two. Similarly, an in-process `EventEmitter` only notifies listeners in the same Node process and loses queued work if that instance restarts. To keep the API stateless, replace `node-cache` with a shared **Redis** cache and replace `EventEmitter` with a durable message queue/broker such as **BullMQ (Redis)** or **RabbitMQ/Kafka**.
