# SwiftParcel Backend REST API

Express.js REST API for the SwiftParcel Courier Booking & Tracking System.

## Prerequisites

- Node.js v18+ (tested on Node v24)
- npm v9+
- MongoDB running locally (default: `mongodb://127.0.0.1:27017/swiftparcel`) or a MongoDB Atlas URI

## Installation

```powershell
cd backend
npm install
```

## Environment Setup

Copy `.env.example` to `.env` and update values as needed:

```powershell
Copy-Item .env.example .env
```

Required variables:
- `PORT=5000`
- `MONGODB_URI=mongodb://127.0.0.1:27017/swiftparcel`
- `JWT_SECRET=replace_with_a_long_random_secret`
- `JWT_EXPIRES_IN=1h`
- `FRONTEND_URL=http://localhost:5173`

## Start the Server

```powershell
# Development (with nodemon auto-reload)
npm run dev

# Production
npm start
```

## Authentication Endpoints

### Register (`POST /api/v1/auth/register`)

```powershell
curl -X POST http://localhost:5000/api/v1/auth/register `
  -H "Content-Type: application/json" `
  -d '{"name":"Aarav Patel","email":"aarav@example.com","phone":"9876543210","password":"password123"}'
```

### Login (`POST /api/v1/auth/login`)

```powershell
curl -X POST http://localhost:5000/api/v1/auth/login `
  -H "Content-Type: application/json" `
  -d '{"email":"aarav@example.com","password":"password123"}'
```

## Example Protected Request (Bearer Token)

```powershell
curl -X GET http://localhost:5000/api/v1/parcels/my `
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>"
```

## Richardson Maturity Model

This API implements **Richardson Maturity Model Level 2** by modeling distinct resources (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and using standard HTTP methods (`GET`, `POST`, `PATCH`) with meaningful HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`, `501`).
It does not yet use hypermedia links (HATEOAS / Level 3), keeping client-server contracts clean and predictable.
