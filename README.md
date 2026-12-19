# CareerCompass — Jobs and Forms Information & Alert Platform

A complete **MERN Stack** (MongoDB, Express.js, React with Vite, Node.js) web application built from the 70-page **CareerCompass Software Requirements Specification (SRS v1.0)**.

- **Project Team:** Wali Muhammad (517815) & Madad Ali (524171)
- **Design Identity:** Professional Blue (`#0B3B66`) & Orange (`#E66A12`) palette with accessible contrast
- **Language:** English

> **Transparency Notice:** CareerCompass is an information and navigation platform. It does not issue official government forms, submit applications on behalf of visitors, make hiring or scholarship decisions, or guarantee acceptance. Always verify final requirements on the original organization's website.

---

## Features Implemented

### Public Experience (No account required)
- **Home Page (`/`)**: Hero with prominent keyword search, 5 category shortcut cards with live counts, **Closing Soon Deadline Alerts** highlight band, latest open opportunities grid (excludes expired items by default), pagination, and transparency overview.
- **5 Controlled Categories (`/category/:category`)**: `Jobs`, `Government Forms`, `Scholarships`, `Admissions`, and `Others` — consistent across navigation, database enum, filters, cards, and detail pages.
- **Search & Combined Filters (`/search`)**: Case-insensitive keyword search (title, benefit summary, description, source, city, coverage, tags) combined with AND semantics across category, city, deadline status (`active`, `closing_soon`, `upcoming`, `not_specified`, `expired`, `all`), and sort order (`latest`, `deadline_asc`, `deadline_desc`).
- **Opportunity Detail Page (`/opportunities/:slug`)**: Full overview, benefits, eligibility, category-specific fields, ordered application steps, source attribution, deadline status badge + date, external link warning (*"You are leaving CareerCompass"*), expired warning banner, demo badge (when `isDemo` is true), and related listings.
- **About & Disclaimer Page (`/about`)**: Mission, scope boundaries, privacy/data minimization statement, verification policy, and project team info.
- **Responsive Design**: Mobile, tablet, and desktop layouts with accessible mobile navigation drawer, collapsible filter panel with visible active chips, visible keyboard focus indicators, and screen-reader labels.

### Protected Administrator Console
- **Secure Sign-In (`/admin/login`)**: Password hashing via `bcryptjs`, signed JWT in an `HttpOnly`, `SameSite` cookie, rate limiting, generic failure messages, and **no public admin registration**.
- **Server-Side Authorization**: Every `/api/admin/*` route verifies the administrator token, active status, and `administrator` role independently of the React UI.
- **Dashboard Overview (`/admin/dashboard`)**: Real MongoDB summary counts, category distribution bars, closing-soon items requiring review, recently updated listings, and recent audit activity.
- **Manage Listings (`/admin/opportunities`)**: Search, status tabs (`All`, `Published`, `Draft`, `Under Review`, `Unpublished`, `Archived`), category & deadline filters, inline Publish/Unpublish with confirmation modal, safe soft-archive (default), permanent delete (for archived records only with confirmation).
- **Create / Edit Form (`/admin/opportunities/new` & `/admin/opportunities/:id/edit`)**: Full validation (client + server), category-specific optional fields, dynamic application steps builder, live duplicate-detection hint, **Preview Listing** mode before publishing, Save as Draft / Mark for Review / Publish actions, double-submit prevention, and form state preservation on recoverable errors.
- **Audit Logs (`/admin/audit-logs`)**: Paginated log tracking sign-ins, failed sign-ins, creates, updates, publishes, unpublishes, archives, and deletions.

---

## Project Structure

```
e:\Project\
├── .env.example                 # Root reference environment template
├── .gitignore
├── package.json                 # Root orchestration scripts
├── README.md                    # Setup, architecture & deployment guide
├── SRS_VERIFICATION_REPORT.md   # Requirement-by-requirement verification report
├── server/                      # Node.js + Express + MongoDB REST API
│   ├── .env.example
│   ├── package.json
│   ├── scripts/
│   │   ├── seed.js              # Idempotent seed script (admin + clearly marked demo records)
│   │   ├── createAdmin.js       # CLI tool to create or rotate an admin password
│   │   └── devWithMemoryDb.js   # Local dev helper using mongodb-memory-server
│   ├── src/
│   │   ├── config/              # Constants, env validation, MongoDB connection
│   │   ├── models/              # Opportunity, Administrator, AuditLog Mongoose schemas
│   │   ├── middleware/          # Auth, error handler, rate limiters, request logger
│   │   ├── validators/          # Strict input, URL, date, and query validators
│   │   ├── utils/               # Deadline status rules, slug generator, ApiError, logger
│   │   ├── services/            # Business logic & MongoDB queries
│   │   ├── controllers/         # Thin HTTP handlers
│   │   ├── routes/              # publicRoutes, authRoutes, adminRoutes
│   │   ├── app.js
│   │   └── server.js
│   └── tests/
│       ├── unit.test.js         # Deadline, slug, category, URL & payload validation tests
│       └── api.integration.test.js # TC-001 to TC-011 + security integration tests
└── client/                      # React 18 + Vite + Tailwind CSS v4 frontend
    ├── .env.example
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── constants/
        ├── utils/
        ├── services/api.js
        ├── context/             # AuthContext, ToastContext
        ├── components/
        │   ├── common/          # DeadlineBadge, StatusBadge, Loading/Empty/Error, Pagination, Modal
        │   ├── layout/          # Header, Footer, PublicLayout, AdminSidebar, AdminLayout
        │   └── opportunities/   # SearchBar, CategoryNav, FilterPanel, OpportunityCard, DetailView
        └── pages/
            ├── public/          # Home, Category, Search, Detail, About, NotFound
            └── admin/           # Login, Dashboard, Manage, Create/Edit+Preview, AuditLogs
```

---

## Prerequisites

- **Node.js** 18+ (tested with Node.js v22.17.1)
- **npm** 9+
- **MongoDB** (either MongoDB Atlas free tier or local MongoDB Community Server)
  - *No local MongoDB installed?* Use `npm run dev:memory` for instant local development/demo powered by a real `mongodb-memory-server` instance (data resets when stopped).

---

## Installation & Local Setup

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment Variables
Copy the example files (never commit real `.env` files to Git):
```bash
# PowerShell
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
```
Edit `server/.env` and set:
- `MONGODB_URI`: Your MongoDB Atlas or local connection string
- `JWT_SECRET`: A strong random secret (generate with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`)
- `CLIENT_ORIGIN`: `http://localhost:5173`
- `CLOSING_SOON_DAYS`: `7` (configurable deadline alert threshold)
- `SEED_ADMIN_EMAIL` & `SEED_ADMIN_PASSWORD`: Initial administrator credentials

### 3. Seed Sample Demonstration Data (real MongoDB)
```bash
npm run seed
```
This creates the initial administrator account (from `server/.env`) and idempotently inserts clearly marked fictional **Demo** records across all 5 categories, major Pakistani cities, all 4 deadline states (`upcoming`, `closing_soon`, `expired`, `not_specified`), plus `draft`, `review`, and `unpublished` records to verify draft isolation.

### 4. Start the Application
- **With your configured MongoDB (`server/.env`):**
  ```bash
  npm run dev
  ```
- **Quick Demo without installing MongoDB locally:**
  ```bash
  npm run dev:memory
  ```
  (Uses `mongodb-memory-server` + seeds demo listings automatically. Default dev admin email: `admin@example.org`, password: `ChangeMe!2026Strong` unless overridden in `server/.env`.)

Open the frontend at: **http://localhost:5173**
API base URL: **http://localhost:5000/api** (Health check: `/api/health`)
Admin portal: **http://localhost:5173/admin/login**

---

## Creating or Rotating an Administrator Account

Public registration is intentionally disabled (SRS Section 53.3). To create or update an administrator:
```bash
npm --prefix server run create-admin -- admin@yourdomain.com "YourStrongPassword!2026" "Admin Name"
```

---

## Running Tests & Quality Checks

```bash
# Backend unit tests + full MongoDB API integration tests (TC-001 to TC-011 + security)
npm test

# Frontend ESLint
npm run lint

# Frontend production build
npm run build
```

---

## API Overview

### Public Endpoints (Published records only)
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Server and database connectivity status |
| `GET` | `/api/categories` | Controlled list of 5 categories + live active/total counts |
| `GET` | `/api/cities` | Distinct city values from published listings |
| `GET` | `/api/opportunities` | Paginated search/filter (`q`, `category`, `city`, `deadlineState`, `includeExpired`, `sort`, `page`, `limit`) |
| `GET` | `/api/opportunities/:idOrSlug` | Single published listing + related items (returns 404 for drafts) |

### Authentication Endpoints
| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/auth/login` | Administrator sign-in (sets `HttpOnly` JWT cookie; rate-limited) |
| `POST` | `/api/auth/logout` | Clears session cookie and logs audit event |
| `GET` | `/api/auth/me` | Returns authenticated admin profile (401 if not signed in) |

### Protected Admin Endpoints (Server-side auth + role enforced)
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/admin/stats` | Dashboard metrics, category breakdown, closing-soon items, recent logs |
| `GET` | `/api/admin/opportunities` | List all records across all statuses with search/filter/pagination |
| `GET` | `/api/admin/opportunities/:id` | Retrieve any record by ID for editing/preview |
| `POST` | `/api/admin/opportunities` | Create opportunity (draft, review, or published) with strict validation |
| `PATCH` | `/api/admin/opportunities/:id` | Update allowed fields (rejects unknown fields) |
| `PATCH` | `/api/admin/opportunities/:id/status` | Publish, unpublish, mark for review, revert to draft, or archive |
| `DELETE` | `/api/admin/opportunities/:id` | Soft-archive by default; `?permanent=true` permanently deletes |
| `POST` | `/api/admin/opportunities/check-duplicate` | Check potential duplicate records by title/source |
| `GET` | `/api/admin/audit-logs` | Paginated administrative audit trail |

---

## Deadline Status Rules (`Asia/Karachi`, UTC+5)

| Status | Rule | UI Label |
| --- | --- | --- |
| `upcoming` | Deadline is more than `CLOSING_SOON_DAYS` ahead | `Upcoming` |
| `closing_soon` | Deadline is today through `CLOSING_SOON_DAYS` ahead (inclusive) | `Closes today` / `Closing soon (N days left)` |
| `expired` | Deadline is before today | `Expired` |
| `not_specified` | Deadline is `null` / empty (never fabricated) | `Deadline not specified` |

---

## Production Deployment Guide

### 1. Database (MongoDB Atlas)
1. Create a MongoDB Atlas cluster and database user with least-privilege read/write access.
2. Restrict Network Access to your API host IP addresses (or temporarily configure carefully).
3. Copy the SRV connection string into your backend host's `MONGODB_URI`.

### 2. Backend API (Render / Railway / VPS)
- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`
- Environment variables:
  - `NODE_ENV=production`
  - `PORT=5000` (or platform-assigned)
  - `MONGODB_URI=<atlas-uri>`
  - `JWT_SECRET=<random-64-char-secret>`
  - `CLIENT_ORIGIN=https://your-frontend-domain.vercel.app`
  - `COOKIE_SECURE=true`
  - `COOKIE_SAME_SITE=none` (required when frontend and backend are on different domains; use `lax` if same domain/proxy)
  - `CLOSING_SOON_DAYS=7`
- After deploying, run `npm run create-admin` (or `npm run seed` for demo) once from the host shell.

### 3. Frontend (Vercel / Netlify)
- Root directory: `client`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_BASE_URL=https://your-api-domain.onrender.com/api`
- Add SPA rewrite rule so client routes resolve to `index.html`:
  - **Netlify (`public/_redirects`):** `/* /index.html 200`
  - **Vercel (`vercel.json`):** rewrite `/(.*)` to `/index.html`

### Backup & Recovery (SRS Section 44.2)
- Use MongoDB Atlas automated snapshots OR schedule `mongodump --uri="$MONGODB_URI" --out=./backup-$(date +%F)`.
- Test restoration into a staging database with `mongorestore` before major schema changes.
