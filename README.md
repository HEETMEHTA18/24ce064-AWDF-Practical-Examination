# SwiftParcel Courier Booking and Tracking System

Student: `24CE064`  
Set: `A`  
Course: `ITUE301 - Advanced Web Development Frameworks`

## Problem Definition

SwiftParcel replaces spreadsheet and phone-based parcel booking with a web platform where customers book and track parcels, agents control operational status, and frequently read hub data is cached. The solution uses React for the component-based frontend, Express for REST API and authentication, and MongoDB/Mongoose for persistent storage.

## Project Structure

```text
/frontend  React (Vite) application
/backend   Express API, Mongoose models, middleware and events
/test.md   Postman and report screenshot checklist
Set - A.pdf  Examination problem statement
```

## Environment Files

Backend `.env`:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_jwt_secret
PORT=5001
```

Frontend `.env`:

```env
VITE_API_URL=http://localhost:5001/api/v1
```

Never commit `.env`. Commit `.env.example` instead.

## MongoDB Atlas Setup

1. Create an Atlas database and database user.
2. Add the local or allowed public IP address to Network Access.
3. Copy the connection string and replace username/password/database values.
4. Place it in `backend/.env` as `MONGO_URI`.
5. Run `npm run seed` in `/backend`.

## Run Locally

Backend:

```bash
cd backend
npm install
npm run seed
npm start
```

Backend URL: `http://localhost:5001/api/v1`

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

## Demo Accounts

Customer:
- `customer@swiftparcel.local`
- `customer123`

Agent:
- `agent@swiftparcel.local`
- `agent123`

## API Summary

- `POST /api/v1/auth/register` - public
- `POST /api/v1/auth/login` - public
- `GET /api/v1/hubs` - public, cached
- `PATCH /api/v1/hubs/:id` - agent/admin
- `POST /api/v1/parcels` - customer/admin
- `GET /api/v1/parcels/my` - customer/admin
- `PATCH /api/v1/parcels/:id/cancel` - owner only
- `PATCH /api/v1/parcels/:id/status` - agent/admin

Full Postman request bodies and expected responses are in [test.md](test.md).

## Richardson Maturity Model

The API reaches **Level 2** of the Richardson Maturity Model. It uses resource-based URLs and standard HTTP methods/status codes, plus clear JSON representations. It does not implement hypermedia controls for client-driven navigation, so it does not reach Level 3.

## Lazy Bundle Evidence

| Build state | Main JavaScript bundle | Separate AgentPanel chunk |
|---|---:|---|
| Before lazy loading (temporary eager import control build) | 364.78 kB raw / 119.92 kB gzip | Included in main bundle |
| After lazy loading (`React.lazy` + `Suspense`) | 362.99 kB raw / 119.63 kB gzip | `AgentPanel-*.js`, 2.05 kB raw / 0.88 kB gzip |

The before measurement was produced by temporarily importing `AgentPanel.jsx` eagerly, running `npm run build`, then restoring the lazy route and rebuilding. The final source uses `React.lazy` and `Suspense`. The build also emits separate Vite DevTools and layout chunks. Confirm the chunk's on-demand network behavior in the browser using the Slow 3G steps in [test.md](test.md).

## Cache Response-Time Evidence

The following three MISS and HIT response-time samples were captured by the Postman-compatible collection:

| Sample | MISS ms | HIT ms |
|---|---:|---:|
| 1 | 140 | 4 |
| 2 | 505 | 1 |
| 3 | 39 | 2 |
| Average | 228.0 | 2.3 |

In this run, cached reads averaged 2.3 ms versus 228.0 ms for database reads; `X-Cache` confirmed the MISS/HIT classification, while timing can vary with network and database load.

The Postman-compatible collection run against `http://localhost:5001/api/v1` completed 40 requests and 41 assertions with zero failures. See [test.md](test.md) for the exact coverage and remaining manual evidence checklist.

## Asynchronous Notification Evidence

After a parcel is booked, the API emits `parcel-booked`. A shared `EventEmitter` runs one notification listener in the background for 2 seconds. The HTTP 201 response is sent without waiting for the notification to finish; the request logger should appear before `[NOTIFY] done` in the server console.

## Scaling Analysis

Three backend instances behind a load balancer make the process-local `node-cache` diverge, because each instance can hold different hub data. Hub changes on one instance may remain invisible on another until TTL expiry. Replace it with a shared Redis or managed cache and use a common invalidation key. The in-process `EventEmitter` also exists only inside one server, so a parcel booked on instance A is not guaranteed to be processed by instance B. Replace it with a durable queue or event broker such as RabbitMQ or Kafka, and keep application state stateless outside the database and shared cache.

## Test Status

- Frontend production build: Passed.
- Frontend lint: Passed with one Fast Refresh-only context warning.
- MongoDB Atlas connection: Passed.
- Hubs seed: Passed.
- Hubs cache MISS/HIT: Passed.
- Hubs cache invalidation: Passed.
- Customer/agent login: Passed.
- Parcel booking at server charge ₹135: Passed.
- Parcel list: Passed.
- Duplicate registration 409: Passed.
- Destination validation 400: Passed.
- Missing token 401: Passed.
- Forward status update: Passed.
- Skipped status 400: Passed.
- Successful cancellation: Passed.

## Submission Report

Prepare `24CE064_SetA_Report.pdf` with the screenshots listed in [test.md](test.md). Keep the GitHub repository public and submit the repository URL plus final commit SHA through the examination form.
