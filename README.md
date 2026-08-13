# Sports Court Booking System

A learning-focused, full-stack system for booking sports courts across multiple branches. The project is currently at the **foundation stage**: project structure, dependencies, Prisma schema, database migration, and bootable frontend/backend are prepared, while feature business logic is intentionally left for later learning exercises.

## Tech Stack

### Frontend

- React 19 and Vite 8
- Redux Toolkit and React Redux
- React Router
- Axios
- Socket.IO Client

### Backend

- Node.js with ESM
- Express 5
- Prisma ORM 7
- MySQL
- Socket.IO

## Planned Features

- `CUSTOMER`, `STAFF`, and `ADMIN` roles
- Multiple branches, sport types, and courts
- Operating hours and temporary branch/court closures
- Online booking with slot-level double-booking protection
- Payment gateway webhooks and refunds
- Realtime court availability
- QR code check-in
- Reviews, notifications, and audit logs

These features are represented in the database design but are **not implemented yet**.

## Role Boundaries

- `CUSTOMER`: browse availability, create and manage their own bookings, pay, view QR codes, and review completed bookings.
- `STAFF`: work only with assigned branches through `StaffBranch`, including operational check-in and court closures.
- `ADMIN`: manage system data and exceptional workflows, without bypassing payment integrity rules.

All authorization decisions must eventually be enforced by the backend. Hiding a frontend button is not authorization.

## Architecture

Backend requests will follow this flow:

```text
Route
  -> Middleware
  -> Controller
  -> Service
  -> Prisma
  -> MySQL
```

Controllers should remain thin. Validation, authorization, transactions, and other business rules belong primarily in services.

The frontend intentionally starts with a simple, conventional structure:

```text
Client/src/
├── assets/
├── components/
├── pages/
├── redux/
├── services/
├── utils/
├── App.jsx
└── main.jsx
```

No Redux store, slice, thunk, selector, or business state has been implemented yet.

The backend follows the same simple convention under `Server/src`: `config`,
`controllers`, `middlewares`, `routes`, `services`, and `utils`. Socket.IO's
foundation configuration lives in `config/socket.js` rather than a separate
feature folder.

## Database Models

The Prisma schema contains 17 models:

1. `User` — identity, role, and account status.
2. `Branch` — branch details and timezone.
3. `StaffBranch` — many-to-many assignment limiting staff to specific branches.
4. `SportType` — sport classification shared by courts.
5. `Court` — branch court, pricing, slot interval, and status.
6. `BranchOperatingHour` — one operating-hours record per branch and weekday.
7. `BranchUnavailablePeriod` — temporary branch closure intervals.
8. `CourtUnavailablePeriod` — temporary court closure intervals.
9. `Booking` — customer, court, server-calculated price, lifecycle, and check-in metadata.
10. `BookingSlot` — individual locked time slots for each booking.
11. `Payment` — gateway payment attempts associated with a booking.
12. `PaymentWebhookLog` — unique gateway events used for webhook idempotency.
13. `Refund` — refund reason and financial processing lifecycle.
14. `BookingStatusHistory` — auditable booking state transitions.
15. `Review` — one review per completed booking.
16. `Notification` — user notifications and delivery state.
17. `AuditLog` — append-only records for important staff/admin/system actions.

Important database protections include:

```prisma
@@unique([courtId, slotStart])
```

on `BookingSlot`, plus unique gateway event IDs, unique check-in tokens, unique booking reviews, and indexes for the main ownership, status, expiry, and time-range queries.

Rules such as `startAt < endAt`, ratings from 1–5, role-specific permissions, and valid status transitions still require service-layer validation when those features are implemented.

## Booking Flow (Planned)

```text
Customer submits courtId, startAt, endAt
  -> Backend authenticates the customer
  -> Backend validates court, branch, hours, closures, and slot alignment
  -> Backend calculates duration and price from database values
  -> Prisma transaction creates Booking + BookingSlots
  -> Booking remains PENDING_PAYMENT and slots remain locked
  -> Verified payment webhook changes the booking to CONFIRMED
```

The frontend must never choose `userId`, price, booking status, or payment status. Availability checks improve user experience, but the database unique constraint is the final double-booking protection.

## Refund Policy

Normal customer cancellation uses only the time remaining before `booking.startAt`:

- At least 24 hours before start, including exactly 24 hours: **100% refund**.
- Less than 24 hours before start: **0% refund**.
- `NO_SHOW`: **0% refund**.
- `CHECKED_IN`: normal cancellation/refund is not allowed.
- `COMPLETED`: normal cancellation/refund is not allowed.
- Provider-caused branch/court unavailability: **100% refund**.

Duplicate payments refund only the duplicate transaction. A failed gateway refund leaves the booking at `CANCEL_PENDING_REFUND`, payment at `REFUND_PENDING`, and refund at `FAILED` for admin review.

## Prerequisites

- Node.js 22.12 or newer
- npm 10 or newer
- MySQL server

## Installation

### Backend

```powershell
cd Server
npm install
Copy-Item .env.example .env
```

Edit `.env` with a real local MySQL connection string and secure values. Then apply the prepared foundation migration and regenerate Prisma Client:

```powershell
npm run prisma:migrate
npm run prisma:generate
npm run dev
```

The backend listens on `http://localhost:4000` by default. Its foundation health endpoint is:

```text
GET /api/health
```

The first example module exposes these public read endpoints:

```text
GET /api/sport-types
GET /api/sport-types/:id
```

Authentication endpoints:

```text
POST /api/auth/register
POST /api/auth/login
```

Login returns a short-lived JWT access token and safe user data. Refresh tokens
and logout/revocation are not implemented yet.

Sport type mutations are protected by JWT authentication and database-backed
`ADMIN` authorization:

```text
POST   /api/admin/sport-types
PATCH  /api/admin/sport-types/:id
DELETE /api/admin/sport-types/:id
```

Send the access token as `Authorization: Bearer <token>`. Login creates a token
whose `sub` is the User id and whose issuer and audience match the configured
values.

### Frontend

```powershell
cd Client
npm install
Copy-Item .env.example .env
npm run dev
```

The Vite development server normally listens on `http://localhost:5173`.

## Environment Variables

Backend (`Server/.env`):

| Variable | Purpose |
| --- | --- |
| `NODE_ENV` | Runtime environment, such as `development` or `production` |
| `PORT` | Express/Socket.IO HTTP port |
| `CLIENT_URL` | Allowed frontend origin |
| `DATABASE_URL` | MySQL URL consumed by Prisma CLI |
| `JWT_SECRET` | Access-token signing and verification secret (at least 32 characters) |
| `JWT_ISSUER` | Expected access-token issuer |
| `JWT_AUDIENCE` | Expected access-token audience |
| `JWT_ACCESS_EXPIRES_IN` | Access-token lifetime, such as `15m` |
| `PAYMENT_SECRET_KEY` | Future payment gateway API secret |
| `PAYMENT_WEBHOOK_SECRET` | Future webhook verification secret |

Frontend (`Client/.env`):

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Base URL for future Axios requests |
| `VITE_SOCKET_URL` | Base URL for future Socket.IO connections |

Never commit real `.env` files or secrets.

## Useful Commands

Backend:

```powershell
npm run dev
npm run start
npm run check
npm run prisma:format
npm run prisma:validate
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

Frontend:

```powershell
npm run dev
npm run build
npm run lint
npm run preview
```

## Current Scope

Foundation, the SportType backend example, customer registration, password
hashing, login/access-token issuance, JWT `authCheck`, and database-backed
`adminCheck` are implemented. Refresh tokens, logout/revocation, Redux logic,
other CRUD modules, availability, booking transactions, payments, webhooks,
refunds, QR check-in, realtime booking events, reviews, and feature tests
remain learning tasks.
