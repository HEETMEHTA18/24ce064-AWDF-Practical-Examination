# SwiftParcel Set A — Postman Test and Evidence Guide

Student: `24CE064`  
Course: `ITUE301 — Advanced Web Development Frameworks`  
API prefix: `http://localhost:5001/api/v1`

This guide covers the API cases and the non-API evidence required by all five tasks in [Set - A.pdf](./Set%20-%20A.pdf). The importable, ordered requests and assertions are in [SwiftParcel.postman_collection.json](./postman/SwiftParcel.postman_collection.json).

> **Do not run the seed script against a database containing data you need.** `backend/seed.js` deletes and recreates the hub records. Use a disposable test database. Never put the real `.env`, MongoDB URI, JWT secret, or real credentials into Postman or a screenshot.

## 1. Start a disposable test stack

The backend uses port `5001`; the Postman collection and frontend use that same value through `backend/.env`, the collection `baseUrl`, and `frontend/.env`. If the port changes, update all three consistently.

Example isolated MongoDB setup (Docker required):

```bash
docker run --name swiftparcel-postman-mongo -d -p 127.0.0.1:27018:27017 mongo:7
```

In a terminal from `backend/`, seed a **new disposable database**. The test-only JWT value below is local, temporary, and must not be used in a deployed environment:

```bash
MONGO_URI='mongodb://127.0.0.1:27018/swiftparcel_postman_test' \
JWT_SECRET='swiftparcel-postman-local-only' PORT=5001 npm run seed
```

Start the API in a second terminal from `backend/` with the same environment values:

```bash
MONGO_URI='mongodb://127.0.0.1:27018/swiftparcel_postman_test' \
JWT_SECRET='swiftparcel-postman-local-only' PORT=5001 npm start
```

Wait for `[MongoDB] connected` and `[Server] listening`. Check `GET http://localhost:5001/api/v1/hubs` returns `200` before running the collection.

The seed creates three hubs (including a non-operational hub) and these agent credentials:

| Role | Email | Password |
|---|---|---|
| Agent | `agent@swiftparcel.local` | `agent123` |

The collection creates unique customer accounts itself. `npm run seed` is only for a disposable database; it resets hubs and creates the seeded agent/customer accounts.

## 2. Import and run in Postman

1. In Postman choose **Import** and select `postman/SwiftParcel.postman_collection.json`.
2. Select the collection's **Variables** tab. Its `baseUrl` defaults to `http://localhost:5001/api/v1`.
3. Restart the backend before a full run. This starts `node-cache` empty so the first `GET /hubs` can be asserted as `MISS`.
4. Open **Collection Runner**, select **SwiftParcel Set A - API Verification**, keep the requests in their listed order, and run all requests. Do not select only individual requests: later requests use tokens and IDs saved by earlier tests.
5. A clean run should have all assertions passing. Registration creates new randomized test accounts and parcels; reruns are safe for account uniqueness, but use the disposable database and restart the API before each full run for the cold-cache assertion.
6. Open **View → Show Postman Console** to see the three MISS/HIT timing arrays and averages emitted by the final cache request. Keep the six individual timings and calculate their averages for the README table; do not make up measurements.

The collection scripts automatically save customer, second-customer, and agent JWTs, the operational and closed hub IDs, parcel IDs, and cache timings. Requests use `Authorization: Bearer <token>` through Postman's Bearer Token auth configuration; do not paste a JWT into source files or screenshots.

## 3. API coverage and expected outcomes

The imported collection includes request bodies and executable assertions. The ordered flow covers:

| Area | Requests / checks | Expected |
|---|---|---|
| Registration and identity | Create a customer while attempting to send `role: agent`; repeat registration; log in; log in with a wrong password; create/login as a second customer; login as seeded agent | `201` and role forced to `customer`; no password in response; duplicate `409`; correct login `200` with 1-hour JWT; bad login `401` |
| Authorization | No token for protected route; customer tries agent-only hub update; second customer tries parcel owner's cancellation | `401`, `403`, `403` respectively |
| Hubs and cache | Three `GET /hubs` MISS/HIT pairs; agent toggles an operational hub, reads invalidated cache, toggles it back; list contains at least three hubs with both operational states | `MISS`, `HIT`, then invalidation `MISS`; response reflects current state; toggled hub restored |
| Parcel input validation | Missing token, blank destination, weight over 30 kg, invalid service, closed hub, valid-format but absent hub ID | `401` for no token; each invalid booking returns structured `400`; no parcel is created |
| Booking and data | Book 2 kg express parcel while submitting a fake `charge: 1`; retrieve customer's parcel list | `201`; server charge `₹135`; status `booked`; tracking ID; populated hub; own data only; newest first; charge input ignored |
| Ownership and cancellation | Other customer attempts cancel; owner cancels; owner tries again | `403`, then `200` with `cancelled`, then `400` |
| Agent status flow | Book 1 kg standard parcel; missing token; customer token; skip directly to `delivered`; advance through each legal state | `₹70`; `401`, `403`, skipped move `400`; `booked → in-transit → out-for-delivery → delivered` each returns `200` |
| Error handlers | Invalid parcel ObjectId; unknown route | Structured `400` and `404` JSON, without stack trace |

Collection assertions also verify that registration cannot grant the agent role, API responses do not include a password, server-generated tracking IDs exist, populated hubs include `name` and `city`, and parcel reads include the newly saved parcel.

### Optional Postman spot-checks

The collection covers these representative cases. To inspect them individually, use:

```http
POST {{baseUrl}}/auth/register
Content-Type: application/json
```

```json
{
  "name": "Postman Customer",
  "email": "unique-address@example.com",
  "password": "postman-test-pass-123",
  "role": "agent"
}
```

Expected: `201`, `data.role` is `customer`, and no password/hash is returned.

```http
POST {{baseUrl}}/parcels
Authorization: Bearer {{customerToken}}
Content-Type: application/json
```

```json
{
  "originHubId": "{{hubId}}",
  "destinationCity": "Ahmedabad",
  "weightKg": 2,
  "serviceType": "express",
  "charge": 1
}
```

Expected: `201`, `data.charge` equals `135` (the client-supplied charge is ignored), `data.status` is `booked`, and `data.trackingId` is present.

## 4. Cache timing measurements (Task 5b)

The collection captures three `GET /hubs` MISS timings and three HIT timings. Its MISS/HIT pair sequence is:

1. Initial database read → cached read.
2. Agent toggles the chosen hub → invalidated database read → cached read.
3. Agent toggles it back → invalidated database read → cached read.

Copy the response times from the Postman Runner/Console into `README.md`; compute each average as the arithmetic mean of the three samples. Verify the `X-Cache` header as well as recording milliseconds. Do not infer the cache result from timing alone: local/network variation can make timings noisy.

| Sample | MISS (ms) | HIT (ms) |
|---|---:|---:|
| 1 | 140 | 4 |
| 2 | 505 | 1 |
| 3 | 39 | 2 |
| Average | 228.0 | 2.3 |

These are the measured values from the final successful Newman run. The matching README table has been updated. For a direct TTL check, send `GET /hubs` twice (the second response must be HIT; the first can be HIT if the cache is already warm), wait at least 60 seconds without requesting hubs or toggling one, then send `GET /hubs` again (expect MISS).

## 5. Manual runtime checks not covered by Postman

Postman verifies the API, not rendered UI, browser chunk loading, MongoDB Compass, or console event ordering. Capture separate evidence for these PDF requirements:

### Task 1 — React pages, components, routes, and state

- [x] Visit `/` and verify the Login/Register page.
- [x] Verify `/book` and `/my-parcels` redirect to `/` when logged out.
- [x] Sign in as a customer; verify booking and parcel-list pages are reachable.
- [x] On `/book`, verify the live estimate for 2 kg express is `₹135`.
- [ ] Submit a booking and verify the server's tracking ID is displayed.
- [x] On `/my-parcels`, verify API-loaded cards show tracking ID, destination, weight, service, charge, status badge, and an Express tag only for express parcels. The status filter was exercised against the already-loaded cards (3 visible, 1 after choosing `cancelled`).
- [x] Sign in as agent and verify `/agent` loads; the AgentPanel module was absent from resource entries before navigating there and appeared after navigation in the Vite development server. A non-agent visiting `/agent` was redirected to `/my-parcels`.

### Task 2 — Loading, lazy route and bundle evidence

- [ ] Verify the parcel list displays a useful error when the API fails and logs out/redirects on API `401`. A loading state was observed while the list was fetching.
- [ ] Restart the app and open DevTools → Network; throttle to **Slow 3G**. Verify the AgentPanel chunk has not loaded before visiting `/agent`, then loads when the lazy route is opened by an agent.
- [x] Verify final build output shows `AgentPanel-*.js` as a separate chunk.
- [x] Record a controlled **before and after** `npm run build` main-JavaScript size comparison in `README.md`. The before build temporarily used an eager `AgentPanel` import; the lazy route was restored and rebuilt afterward.
- [ ] Capture the DevTools Network screenshot under Slow 3G showing that AgentPanel is requested only after opening `/agent`.

### Task 3 — Middleware and asynchronous notification

- [ ] Confirm backend logs include request method, path, final status and response time for requests, including errors.
- [ ] After a successful parcel booking, observe the API's `201` response and backend console. Verify the `[METHOD] POST [PATH] ... [STATUS] 201` request log appears before `[NOTIFY] done`, which is delayed by approximately two seconds.
- [ ] Save a console screenshot that includes both lines and timestamps. Do not include tokens or database connection strings.

### Task 4 — MongoDB and persistence

- [ ] In MongoDB Compass/Atlas, verify the `Customer`, `Hub`, and `Parcel` collections and three seeded hubs (including a non-operational hub).
- [ ] Verify a newly booked parcel is persisted with references, calculated charge, tracking ID, status, and timestamps.
- [ ] Save a screenshot of the persisted parcel document. Hide connection details and credentials.

### Task 5 — Design analysis

- [x] In `README.md`, keep the Richardson Maturity Model level and a short justification.
- [x] Include the measured cache table and one sentence interpreting its actual measurements.
- [x] Include the 3–5-line scaling analysis: process-local `node-cache` can diverge across instances and the in-process EventEmitter is not shared/durable; propose a shared cache and durable queue/broker, keeping application instances stateless.

## 6. Required report screenshots and final submission

The PDF report must be named `24CE064_SetA_Report.pdf`. Include each required item from the exam PDF:

1. MyParcels page showing parcel cards, status badges and status filter.
2. Postman successful `POST /api/v1/parcels` with `201`.
3. Postman structured `400` validation error or `409` duplicate registration.
4. Build output with a separate AgentPanel chunk.
5. DevTools Network under Slow 3G showing the chunk downloaded only after opening `/agent`.
6. Postman headers showing `X-Cache: MISS` and `X-Cache: HIT`.
7. Backend console with the booking request log before `[NOTIFY] done`.
8. MongoDB Compass/Atlas showing the saved Parcel document.

The exam also requires a public repository link and final commit SHA submitted with the report via the faculty form. Keep the real `.env` out of Git and provide `.env.example`.

## 7. Requirement traceability and current verification record

Use the table as an evidence checklist. A test plan or source-code inspection alone is not proof that a live request or screenshot was completed; fill evidence links/filenames only after capturing them.

| Exam task | Requirement coverage in this guide | Evidence to retain |
|---|---|---|
| Task 1 | UI routes, authentication gating, estimate, cards, filter, cancel visibility and role-gated agent page | Browser screenshots and interaction checks |
| Task 2 | API-backed booking/list, loading/error/401 behavior, lazy route and measured build comparison | Build outputs, README bundle table, Slow 3G Network screenshot |
| Task 3 | All eight endpoints, auth/role checks, validation, structured errors, request log and async event order | Postman Runner results and backend console screenshot |
| Task 4 | Schema-related API behavior, hub rules, computed charge, persistence, owner checks and state transitions | Postman results and MongoDB document screenshot |
| Task 5 | 60-second cache behavior, invalidation, 3 MISS/HIT measurements and scale-out analysis | Postman headers/timing table and README analysis |

| Verification run | Result |
|---|---|
| Postman/Newman collection execution | PASS — `npx --yes newman run postman/SwiftParcel.postman_collection.json --env-var baseUrl=http://localhost:5001/api/v1`; 40 requests, 41 assertions, 0 failures |
| Cache timings | PASS — MISS: 140/505/39 ms (average 228.0 ms); HIT: 4/1/2 ms (average 2.3 ms) |
| Frontend build and lint | PASS — `cd frontend && npm run build && npm run lint`; separate AgentPanel chunk emitted; lint reports one Fast Refresh warning in AuthContext |
| Bundle-size comparison | PASS — eager-import control build 364.78 kB raw / 119.92 kB gzip; lazy build 362.99 kB raw / 119.63 kB gzip; AgentPanel chunk 2.05 kB raw / 0.88 kB gzip |
| 60-second cache TTL | PASS — warm cache returned HIT twice; after a 62-second wait the next `GET /hubs` returned MISS |
| Required screenshots collected | NOT YET — collect the eight report screenshots listed above, especially the Slow 3G chunk behavior, console event order, Postman response/header captures, UI, and MongoDB document |

The recorded API run used the already-running project backend on port `5001` and its configured MongoDB database. It created uniquely named Postman accounts and parcels; the collection does not delete data. For future runs, prefer the disposable database setup in section 1 and review any existing test records before cleanup.
