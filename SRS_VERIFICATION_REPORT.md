# CareerCompass — SRS Verification & Compliance Report

**Document Basis:** CareerCompass Software Requirements Specification (Version 1.0, 70 pages)  
**Stack Implemented:** MERN Stack (MongoDB, Express.js, React + Vite + Tailwind CSS v4, Node.js)  
**Project Team:** Wali Muhammad (517815), Madad Ali (524171)  
**Verification Date:** 2026-12-19

---

## 1. Functional Requirements Verification (Appendix A: FR-001 to FR-021)

| ID | Requirement Summary | Status | Evidence / Implementation |
| --- | --- | --- | --- |
| FR-001 | Display published opportunities on public home page | **Completed** | `HomePage.jsx` calls `GET /api/opportunities`; verified by `api.integration.test.js` (TC-001) |
| FR-002 | Display title and category for each listing | **Completed** | `OpportunityCard.jsx` renders title + category pill; verified by TC-002 |
| FR-003 | Display benefit summary and deadline state on each card | **Completed** | `OpportunityCard.jsx` + `DeadlineBadge.jsx`; verified by TC-002 |
| FR-004 | Detail view for each published opportunity | **Completed** | `OpportunityDetailPage.jsx` + `GET /api/opportunities/:idOrSlug` (404 on drafts); verified by TC-003 |
| FR-005 | Working application link when supplied | **Completed** | Safe external link button with `"You are leaving CareerCompass"` notice and `noopener noreferrer` |
| FR-006 | Keyword search across relevant listing text | **Completed** | Case-insensitive escaped-regex search across title, benefitSummary, description, sourceName, city, coverage, tags; verified by TC-004 & TC-005 |
| FR-007 | Filter by category (5 fixed categories) | **Completed** | `Jobs`, `Government Forms`, `Scholarships`, `Admissions`, `Others`; verified across API & UI |
| FR-008 | Filter by city or coverage | **Completed** | Dynamic `/api/cities` dropdown + server-side `$or: [city, coverage]` filter |
| FR-009 | Combined filters with AND semantics | **Completed** | `opportunityService.js` builds `$and` query combining keyword, category, city, and deadlineState; verified by TC-006 |
| FR-010 | Clear active filters | **Completed** | Active filter chips + `Clear all filters` button on `FilterPanel.jsx` and `EmptyState.jsx`; verified by TC-007 |
| FR-011 | Show no-results state when nothing matches | **Completed** | `EmptyState.jsx` displays exact SRS message (`"No opportunities match your search. Try changing or clearing your filters."`) |
| FR-012 | Display supplied deadline | **Completed** | Formatted cleanly in `en-PK` (`Asia/Karachi`) on cards and detail page |
| FR-013 | Identify expired listings | **Completed** | Server & UI classify past dates as `expired`; excluded from default active home view and available in Expired Archive |
| FR-014 | Highlight approaching deadlines with text + visual cues | **Completed** | `DeadlineBadge.jsx` pairs orange highlight + alert icon + `"Closing soon (N days left)"` / `"Closes today"` text |
| FR-015 | Never fabricate a missing deadline | **Completed** | `null` stored in MongoDB and displayed as `"Deadline not specified"` |
| FR-016 | Restrict admin functions to authenticated administrators | **Completed** | `requireAdmin` middleware applied to all `/api/admin/*` routes + `ProtectedRoute` in React |
| FR-017 | Allow admin to create an opportunity | **Completed** | `AdminOpportunityFormPage.jsx` + `POST /api/admin/opportunities`; verified by TC-009 |
| FR-018 | Validate required fields before saving | **Completed** | Client + server validation (`opportunityValidators.js` + Mongoose schema); verified by TC-008 |
| FR-019 | Allow admin to edit a listing | **Completed** | `/admin/opportunities/:id/edit` + `PATCH /api/admin/opportunities/:id` |
| FR-020 | Allow admin to publish or unpublish a listing | **Completed** | `PATCH /api/admin/opportunities/:id/status` with confirmation modals; verified by TC-010 & TC-011 |
| FR-021 | Provide success and error feedback for admin actions | **Completed** | `ToastContext.jsx` + inline field errors + alert banners using exact SRS messages |

---

## 2. Non-Functional Requirements Verification (Appendix B: NFR-001 to NFR-018)

| ID | Requirement Summary | Status | Evidence / Notes |
| --- | --- | --- | --- |
| NFR-001 | Public listing queries return only needed fields | **Completed** | `PUBLIC_LIST_PROJECTION` limits list payload to card fields |
| NFR-002 | Result lists paginated / bounded | **Completed** | Default `12`, capped at `MAX_PAGE_SIZE=50` server-side |
| NFR-003 | Search & filtering responsive | **Completed** | Debounced client input (350ms) + MongoDB indexes |
| NFR-004 | Database indexes support frequent queries | **Completed** | Compound indexes on `(status, publishedAt)`, `(category, status, publishedAt)`, `(city, status, publishedAt)`, `(deadline, status)`, plus weighted text index |
| NFR-005 | Admin passwords never stored in plain text | **Completed** | `bcryptjs` hash with cost factor 12; `select: false` on `passwordHash` |
| NFR-006 | All protected API routes enforce auth server-side | **Completed** | `router.use(requireAdmin)` in `adminRoutes.js`; verified by security test (401 without/invalid token) |
| NFR-007 | Secrets stored in environment configuration | **Completed** | `.env` gitignored; safe `.env.example` templates provided with placeholders |
| NFR-008 | Production traffic uses HTTPS | **Documented** | Deployment instructions specify HTTPS, `COOKIE_SECURE=true`, and `helmet` headers |
| NFR-009 | Public browsing collects no unnecessary personal data | **Completed** | Zero visitor accounts, CNIC, phone, or document uploads |
| NFR-010 | Responsive mobile, tablet, and desktop layouts | **Completed** | Tailwind CSS responsive grid, mobile nav drawer, collapsible filter panel with visible active chips |
| NFR-011 | Forms have labels and clear validation feedback | **Completed** | Explicit `<label htmlFor>`, `aria-invalid`, field-specific errors |
| NFR-012 | Status never communicated by color alone | **Completed** | Icons + explicit text labels on all deadline and status badges |
| NFR-013 | Consistent navigation labels | **Completed** | Shared `CATEGORIES` constants across client and server |
| NFR-014 | Mainstream browser compatibility | **Completed** | Standard ES2022 / React 18 / Tailwind CSS build via Vite |
| NFR-015 | Modular, maintainable code structure | **Completed** | Layered Express backend (routes/controllers/services/models/validators/middleware) and feature-grouped React client |
| NFR-016 | Errors logged without exposing secrets | **Completed** | `logger.js` redacts passwords/tokens/cookies; production error handler hides stack traces |
| NFR-017 | Useful failure states | **Completed** | `ErrorState.jsx` with Retry button, distinct 404/network/validation/auth error handling |
| NFR-018 | Documented deployment and recovery process | **Completed** | Full Atlas/Render/Vercel deployment + `mongodump`/`mongorestore` backup guide in `README.md` |

---

## 3. Additional Extended SRS Modules Implemented

- **Listing Lifecycle (Section 17.3)**: Full `draft` → `review` → `published` → `unpublished` → `archived` lifecycle.
- **Category-Specific Optional Fields (Section 38.2)**: Employer/jobType, department/purpose, institution/levelOfStudy/fundingSummary, programme/intake, and subtype.
- **Duplicate Check Helper (Section 38.4)**: Admin form checks potential duplicate title/source records via `POST /api/admin/opportunities/check-duplicate`.
- **Preview Mode before Publish (Section 15.3)**: Admin form reuses `OpportunityDetailView` to preview exactly how visitors will see a listing before publishing.
- **Audit Logging (Sections 7.3, 20.1, 57.4)**: `AuditLog` schema + `/admin/audit-logs` viewer capturing logins, failed logins, creates, updates, status transitions, archives, and deletes.
- **External Link Safety (Section 55)**: Strict `http://`/`https://` URL validation rejecting `javascript:`, `file:`, and `data:` schemes; `"leaving CareerCompass"` disclaimer with domain preview.
- **Demo Data Honesty (Appendix C.4 & F.4)**: All seeded records carry `isDemo: true`, visible **Demo** badge, fictional `example.org` domains, and span all 5 categories + all 4 deadline states.
- **User Accounts, Bookmarks & Moderated Submissions (Sections 35.1 & 57.2 — Added on User Request)**: Public **Login (`/login`)** and **Sign Up (`/register`)** in the header; unified login automatically routes regular users (`role: 'user'`) to `/dashboard` and administrators to `/admin/dashboard`; MongoDB-backed **Save/Bookmark** buttons on cards and detail pages; **Submit Opportunity (`/submit`)** always enters `review` (Under Review) state and never auto-publishes until approved by an administrator (`403 Forbidden` enforced for regular users on `/api/admin/*`).
- **Full-English On-Site Apply Workflow (Added on User Request)**: Direct **Apply** button on every active card and **Apply Now** on every detail page (`/opportunities/:slug/apply`), MongoDB-backed `Application` model with unique `CC-XXXXXXXX` reference IDs, duplicate-email prevention (`409`), closed-deadline blocking (`400`), **My Applications** tab in `/dashboard` with **`Applied`** status badges, and `/admin/applications` reviewer panel (`Submitted`, `Under Review`, `Shortlisted`, `Not Selected` with reviewer notes). The external **Visit Official Website** link remains visible alongside Apply for transparency.

---

## 4. Automated Test Execution Results

| Suite | Command | Result |
| --- | --- | --- |
| Backend Unit Tests | `npm --prefix server run test:unit` | **13 passed, 0 failed** (deadline boundaries, date validation, categories, slugs, URL/payload/query validators) |
| Backend API Integration Tests | `npm --prefix server run test:api` | **17 passed, 0 failed** (TC-001 through TC-011 + security + user registration/bookmark/submission/RBAC tests against real MongoDB via `mongodb-memory-server`) |
| Frontend ESLint | `npm --prefix client run lint` | **0 errors, 0 warnings** |
| Frontend Production Build | `npm --prefix client run build` | **Succeeded** (`dist/` built cleanly with Vite) |
| Live Browser E2E Check (Desktop + Mobile `390×844`) | `http://localhost:5173` | **Passed** (public discovery, category counts, detail view, combined filters, empty-state reset, admin login/validation/preview/draft/publish/unpublish/audit-logs, mobile drawer & collapsible filter panel) |

> **Issues found & fixed during live browser verification:**
> 1. Empty-state `"Clear All Filters"` race condition with debounced keyword search in `SearchPage.jsx` / `CategoryPage.jsx` (fixed via functional `setSearchParams` updater and guarded debounce).
> 2. Duplicate native browser cancel `×` icon inside `<input type="search">` (fixed in `client/src/index.css`).
> 3. Duplicate DOM `id`s on filter `<select>` controls between desktop and mobile layouts in `FilterPanel.jsx` (consolidated into a single responsive DOM instance with valid `<label htmlFor>` associations).
> 4. Stale validation alert banner persisting above Preview Mode in `AdminOpportunityFormPage.jsx` (cleared on edit and when toggling Preview Mode).

---

## 5. Intentionally Out-of-Scope / Future Enhancements (SRS Sections 4.3, 35, 47)

These items are explicitly listed in the SRS as **Could-have / Future Enhancements** or **Not in initial scope** and were intentionally NOT added so core catalogue integrity remains intact:
- Automated Email / SMS / WhatsApp / Web Push alert delivery (Section 14.4 & 35.2)
- Automated external website scraping or AI job matching (Section 4.3)
- Direct application submission on behalf of users (Section 2.3)
- Multi-level admin/editor/reviewer roles (Section 7.5)
- Public inaccuracy reporting queue (Section 57.3)

---

## 6. Deployment & Environment Notes

- **Remaining step for live production deployment:** Connect a production MongoDB Atlas URI in `server/.env` (or hosting provider env vars), generate a 32+ character `JWT_SECRET`, deploy the backend API and frontend build, and run `npm run create-admin` / `npm run seed` as documented in `README.md`.
- Local MongoDB was not installed on the development workstation, so live local verification and automated integration tests were executed against a real MongoDB instance started by `mongodb-memory-server` (`npm run dev:memory`).
