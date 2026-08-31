# Meridian HMS — Hospital Management System

A full-stack hospital management system built with **Next.js (App Router,
TypeScript)** and **MySQL**. It covers patient registration, doctor
scheduling, appointments, ward/bed admissions, billing & invoicing, pharmacy
inventory, and staff management — with role-based access control for
Admins, Doctors, Receptionists, Pharmacists, and Nurses.

## Stack

- **Framework:** Next.js 16 (App Router, Server Components, Route Handlers)
- **Language:** TypeScript
- **Database:** MySQL 8+ via `mysql2` (hand-written SQL, no ORM — full
  control over queries and transactions)
- **Auth:** JWT session cookies (`jose`) + bcrypt password hashing, edge
  middleware route protection, role-based module access
- **Styling:** Tailwind CSS v4 with a custom clinical design system
  (Space Grotesk / Inter / IBM Plex Mono, teal + coral palette)
- **Charts:** Recharts

## 1. Prerequisites

- Node.js 20+
- A running MySQL 8+ server (local, Docker, or managed — e.g. PlanetScale,
  RDS, Cloud SQL)

## 2. Set up the database

Create the schema and load the demo data:

```bash
mysql -u root -p < src/lib/db/schema.sql
mysql -u root -p meridian_hms < src/lib/db/seed.sql
```

`schema.sql` creates the `meridian_hms` database and all tables (users,
patients, doctors, appointments, wards, beds, admissions, medicines,
prescriptions, invoices, invoice_items, staff, activity_log) with proper
foreign keys, enums, and indexes.

`seed.sql` loads realistic demo data — departments, doctors, patients, wards
& beds (some pre-occupied), appointments, admissions, medicines, invoices,
and staff — plus 5 login users, one per role.

## 3. Configure environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local` with your MySQL credentials:

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=meridian_hms
SESSION_SECRET=generate-a-long-random-string-here
```

Generate a strong `SESSION_SECRET` with `openssl rand -base64 48`.

## 4. Install dependencies & run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected
to the login page.

## Demo accounts

All seeded users share the password **`Password123!`**

| Email                  | Role          |
|-------------------------|---------------|
| admin@meridian.hms      | Administrator |
| n.rao@meridian.hms      | Doctor        |
| e.cross@meridian.hms    | Doctor        |
| p.shah@meridian.hms     | Receptionist  |
| m.diaz@meridian.hms     | Pharmacist    |

## Modules

| Module | What it does |
|---|---|
| **Dashboard** | Live stats (patients, beds, appointments, outstanding revenue), weekly appointment volume chart, department load, upcoming appointments, recent admissions, low-stock alerts |
| **Patients** | Register/edit patients, auto-generated MRNs, full clinical history (appointments, admissions, prescriptions, billing) on one page |
| **Doctors** | Manage doctor profiles, specialization, department, fees, availability days, and view each doctor's upcoming schedule |
| **Appointments** | Book appointments with automatic double-booking prevention for a doctor/date/time slot; inline status workflow (Scheduled → Confirmed → Completed / No-show) |
| **Admissions & Beds** | Visual ward/bed occupancy map; admit a patient to an available bed (transactional, race-safe); discharge with summary notes; automatically frees the bed |
| **Billing** | Create itemized invoices (consultation, room charge, medicine, lab test, procedure), tax & discount handling, record partial/full payments |
| **Pharmacy** | Medicine inventory with SKUs, stock levels, reorder thresholds, low-stock banner, quick +/- stock adjustment |
| **Staff** | Manage non-doctor hospital staff — designation, department, shift, status |

## Role-based access

Access to each module is enforced both in the UI (sidebar links are
filtered) and in every API route (server-side check), defined centrally in
`src/lib/auth/rbac.ts`:

| Module | Admin | Doctor | Receptionist | Pharmacist | Nurse |
|---|:---:|:---:|:---:|:---:|:---:|
| Dashboard | ✅ | ✅ | ✅ | ✅ | ✅ |
| Patients | ✅ | ✅ | ✅ | — | ✅ |
| Doctors | ✅ | — | ✅ | — | — |
| Appointments | ✅ | ✅ | ✅ | — | ✅ |
| Admissions & Beds | ✅ | ✅ | ✅ | — | ✅ |
| Billing | ✅ | — | ✅ | — | — |
| Pharmacy | ✅ | ✅ | — | ✅ | — |
| Staff | ✅ | — | — | — | — |

## Project structure

```
src/
  app/
    login/                  # Public login page
    (app)/                  # Protected app shell (sidebar + topbar)
      dashboard/
      patients/[new|:id|:id/edit]
      doctors/[new|:id|:id/edit]
      appointments/[new|:id/edit]
      admissions/[new|:id]
      billing/[new|:id]
      pharmacy/[new|:id/edit]
      staff/[new|:id/edit]
    api/                    # Route handlers (REST-style JSON API)
      auth/, patients/, doctors/, appointments/, admissions/,
      invoices/, medicines/, staff/, departments/, lookups/
  components/
    ui/                     # Button, Field, Card, Badge, Table, Avatar, StatCard
    layout/                 # Sidebar, Topbar
    forms/                  # Client-side create/edit forms per module
    charts/                 # Recharts wrappers
  lib/
    db/                     # mysql2 pool, query helpers, schema.sql, seed.sql
    data/                   # Server-side data-access functions per module
    auth/                   # Session (JWT) + RBAC
    validators.ts           # Zod schemas for every API input
    utils.ts                # Formatting helpers (currency, dates, codes…)
  middleware.ts              # Edge auth guard for all routes
```

## Notes on the database layer

This project intentionally uses **raw SQL via `mysql2`** instead of an ORM,
which keeps every query visible and auditable in `src/lib/data/*.ts`. Multi-
step operations that must be atomic — admitting a patient (bed lock + insert
+ patient status update) and recording a payment — run inside SQL
transactions via `withTransaction()` in `src/lib/db/index.ts`.

## Production checklist

- Set a strong, unique `SESSION_SECRET`
- Put MySQL credentials in your hosting platform's secret manager, not in
  the repo
- Consider adding a migrations tool (e.g. `db-migrate`, Flyway) if the
  schema will evolve after go-live — `schema.sql` is a snapshot, not a
  migration chain
- Add rate limiting to `/api/auth/login` in front of the app (e.g. at your
  reverse proxy) for brute-force protection
