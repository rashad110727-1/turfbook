# TurfBook BD — Turf & Court Booking Platform

Full-stack turf and court booking web application built for Bangladesh with role-based dashboards (**Player**, **Turf Owner**, **Admin**), server-enforced double-booking prevention, Google Sign-In, and server-verified **SSLCommerz Sandbox (v4)** payments.

## Problem Statement
Local football, cricket, badminton, and basketball teams still coordinate bookings via phone calls and Messenger, causing double bookings, unclear slot availability, and manual payment tracking. TurfBook BD provides real-time slot locking, JWT + RBAC protection, and server-side transaction validation.

## Roles & Permissions
* **Player (`player`):** Browse/search/filter turfs, lock available date-slot bookings, pay online via SSLCommerz Sandbox, view booking/payment history, and cancel/delete `Pending` bookings.
* **Turf Owner (`owner`):** Create, edit, and delete owned turfs (CRUD), inspect incoming bookings, transition `Paid` → `Approved` → `Completed`, or cancel eligible bookings.
* **Admin (`admin`):** View platform-wide statistics, manage users (change roles, block/unblock), and inspect all turfs and payment transactions.

## Key Features
* **Authentication & RBAC:** Email/password auth + Google Sign-In (`google-auth-library`), signed JWT `Bearer` tokens, and `verifyToken`, `authorizeRoles`, `verifyAdmin` middleware.
* **Discovery & Filtering:** Server-side search, city/sport filtering, sorting, and pagination on `/turfs`.
* **Double-Booking Protection:** Server-side check and compound index on `{ turf, date, slot, status }` for active bookings (`Pending`, `Paid`, `Approved`, `Completed`).
* **Server-Verified Payments:** SSLCommerz Sandbox v4 checkout (`/api/payments/init`) with server-side validation (`validationserverAPI.php`) plus `ssl-success`, `ssl-fail`, `ssl-cancel`, and `ssl-ipn` handlers.
* **Role Dashboards:** Dedicated App Router portals at `/dashboard/player`, `/dashboard/owner`, and `/dashboard/admin`.

## Tech Stack
* **Frontend:** Next.js 16 (App Router), React 19, Tailwind CSS v4, Axios, Lucide Icons
* **Backend:** Node.js, Express 5, Mongoose, MongoDB Atlas, Zod v4, JWT, bcryptjs, `google-auth-library`, Helmet, Morgan
* **Payment:** SSLCommerz Sandbox (API v4)

## Live Links & Repositories
* **Live Client:** https://turfbook-liard.vercel.app
* **Preview / Branch Client:** https://turfbook-git-main-pioneer-1971.vercel.app
* **Live Server:** https://turfbook-m0ya.onrender.com
* **Client Repository:** https://github.com/rashad110727-1/turfbook-client
* **Server Repository:** https://github.com/rashad110727-1/turfbook-server

## Seeded Test Accounts
* **Admin:** `admin@turfbook.bd` / `Pass1234!`
* **Owner:** `owner@turfbook.bd` / `Pass1234!`
* **Player:** `player@turfbook.bd` / `Pass1234!`

## Environment Variables

### Backend (`turfbook-server/.env` / Render)
* `PORT` — `10000` (Render) or `5000` (local)
* `MONGODB_URI` — `<your-mongodb-atlas-uri>`
* `JWT_SECRET` — `<strong-random-secret>`
* `JWT_EXPIRES_IN` — `7d`
* `GOOGLE_CLIENT_ID` — `<google-oauth-web-client-id>`
* `CLIENT_URL` — `https://turfbook-liard.vercel.app` (no trailing slash)
* `SERVER_URL` — `https://turfbook-m0ya.onrender.com` (no trailing slash)
* `SSL_STORE_ID` — `<your-sslcommerz-sandbox-store-id>`
* `SSL_STORE_PASSWD` — `<your-sslcommerz-sandbox-store-passwd>`
* `SSL_IS_LIVE` — `false`

### Frontend (`turfbook-client/.env.local` / Vercel)
* `NEXT_PUBLIC_API_URL` — `https://turfbook-m0ya.onrender.com/api`
* `NEXT_PUBLIC_GOOGLE_CLIENT_ID` — `<google-oauth-web-client-id>`

## Local Setup
```bash
# 1. Server
cd turfbook-server
npm install
npm run seed
npm run dev

# 2. Client
cd turfbook-client
npm install
npm run dev
