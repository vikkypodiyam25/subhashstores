# New Subhash General Stores — Full-Stack E-Commerce Platform

> **Best Quality with Reasonable Rate**  
> High School Road, Infront of Hata Ground, Jagdalpur, District Bastar, Chhattisgarh, India - 494001  
> **Proprietor:** Deepak Jain | **Mobile / WhatsApp:** +91 9009446633 | **Email:** deepakjain4001@gmail.com | **Instagram:** [@jain_deepak](https://www.instagram.com/jain_deepak/)  
> **Designed & Developed by:** Mirror Infotech Team

---

## Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 3, Radix UI (Shadcn-style design system), Lucide React, Recharts, Sonner
- **Typography:** Playfair Display (luxury headings), Inter (UI body), Noto Sans Devanagari (Hindi support)
- **Backend:** Next.js Server Actions & Route Handlers (Node.js runtime), Zod validation, decimal-safe paise arithmetic (`src/lib/money.ts`)
- **Database:** PostgreSQL + Prisma ORM (normalized schema, transactions, indexes, stock ledger)
- **Authentication & RBAC:** Auth.js (`next-auth` v5) with Credentials provider, `bcryptjs` password hashing, Edge-safe middleware, HttpOnly SameSite cookies, live DB role/active checks (`SUPER_ADMIN`, `ADMIN`, `MANAGER`, `STAFF`, `CUSTOMER`)
- **Media Storage:** Dual adapter (`src/lib/storage.ts`) — Cloudinary in production when credentials are set, safe local disk storage (`public/uploads/`) with magic-byte MIME validation in local development
- **Testing:** Vitest (unit & validation tests) + Playwright (multi-viewport E2E tests)

---

## Prerequisites

1. **Node.js** 20+ (tested on v25.9.0)
2. **PostgreSQL** 14+ (PostgreSQL 18 detected locally at `C:\Program Files\PostgreSQL\18`) — or Docker Desktop
3. **npm** 10+

---

## Quick Start (Localhost)

### 1. Install Dependencies
```bash
npm install --legacy-peer-deps
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```powershell
Copy-Item .env.example .env
```
Update `DATABASE_URL` with your local PostgreSQL credentials and set a strong random `AUTH_SECRET`:
```bash
# Example secret generation:
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 3. Create PostgreSQL Database & Run Migrations
Create a database named `new_subhash_stores` in PostgreSQL (via pgAdmin or `psql`), then run:
```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 4. Seed Official Categories, Store Settings & (Optional) Dev Demo Products
- Official categories seeded from the business card: Artificial Jewellery, Glass Bangles, Branded Cosmetics, Beauty Parlour Products, Vardhman Wool, plus merchandising collections (New Arrivals, Trending Products, Best Sellers).
- Clearly marked demo products (`isDemoData: true`, labeled `DEV DEMO`) are inserted **only** when `SEED_DEMO_DATA="true"` and `NODE_ENV !== "production"`.
```bash
npm run db:seed
```

### 5. Create Your Initial Super Admin Account (Secure — No Hardcoded Passwords)
```bash
npm run db:bootstrap-admin
```
Follow the interactive prompts (or supply `SUPER_ADMIN_NAME`, `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PHONE`, `SUPER_ADMIN_PASSWORD` temporarily in your shell environment).

### 6. Start the Development Server
```bash
npm run dev
```
- **Storefront:** http://localhost:3000
- **Customer Login:** http://localhost:3000/login
- **Admin Login:** http://localhost:3000/admin/login
- **Admin Dashboard:** http://localhost:3000/admin

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Generate Prisma Client and run production build |
| `npm run start` | Start production server |
| `npm run typecheck` | Run TypeScript strict type checking (`tsc --noEmit`) |
| `npm run lint` | Run ESLint |
| `npm test` | Run Vitest unit & validation test suite |
| `npm run test:e2e` | Run Playwright E2E tests (desktop, tablet, mobile) |
| `npm run db:generate` | Regenerate Prisma client |
| `npm run db:migrate` | Run Prisma migrations in development |
| `npm run db:migrate:deploy` | Apply Prisma migrations in production |
| `npm run db:seed` | Seed store settings, official categories, hero banner, optional dev demo items |
| `npm run db:bootstrap-admin` | Interactively create/promote a `SUPER_ADMIN` account |
| `npm run db:studio` | Open Prisma Studio GUI |

---

## External Integrations & Production Credentials

The app runs completely on localhost **without paid external services**:

1. **Image Hosting (Cloudinary):**
   - Optional locally — uploads automatically save under `public/uploads/<folder>/`.
   - For production (Vercel/serverless), set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.
2. **Email Delivery (Password Reset):**
   - We do **not** implement fake OTPs or fake email confirmations.
   - When `SMTP_*` env vars are omitted in development, password reset links print safely to the server console.
   - Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and `SMTP_FROM` (and connect an email transport in `src/actions/auth.ts`) before enabling self-service email resets in production.
3. **WhatsApp Click-to-Chat vs Automatic Notifications:**
   - All WhatsApp buttons use official `https://wa.me/919009446633?text=...` URL-encoded Click-to-Chat links (opens WhatsApp with a pre-filled message; does not silently send messages).
   - Automatic order notifications require the official WhatsApp Business Platform API with approved templates and credentials.
4. **Online Payment Gateways:**
   - Only configurable COD, Pay at Store, and optional Manual UPI confirmation are enabled by default. Do not activate online payment gateways until business KYC and API keys are approved.
5. **Push Notifications:**
   - A PWA manifest (`src/app/manifest.ts`) is included. Web Push notifications are not claimed active until a real push provider and subscription flow are added.

---

## Security Features Implemented

- Passwords hashed with `bcryptjs` (cost factor 12)
- Role-Based Access Control enforced server-side (`src/lib/auth-guards.ts` & `src/lib/rbac.ts`)
- Public registration strictly creates `CUSTOMER` accounts only
- Secure initial Super Admin bootstrap CLI (zero hardcoded admin passwords)
- Strict ownership enforcement on orders and addresses (customers cannot access another customer's records)
- Server-side price, stock, coupon, tax, and delivery recalculation using decimal-safe integer paise arithmetic
- Atomic `prisma.$transaction` stock deduction & `InventoryLedger` logging
- `idempotencyKey` unique constraint preventing duplicate order submissions
- Secure image uploads (extension + MIME + magic-byte signature validation + 5 MB size cap)
- Formula-injection-safe CSV exports (`escapeCsvCell`)
- Rate limiting on login, registration, password reset, checkout, contact enquiries, and uploads
- Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`)
- `AdminActivityLog` auditing all admin mutations
- No passwords or hashes exposed in Customer Management or API responses

---

## Production Deployment Checklist (Vercel + Managed PostgreSQL)

1. Provision a managed PostgreSQL database (Neon, Supabase, Railway, or RDS) and copy its pooled `DATABASE_URL`.
2. Upgrade Next.js to the latest patched security release (`15.3.x`+ / `15.5.x`+) addressing CVE-2025-66478 before public launch.
3. Configure `DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL`, `NEXT_PUBLIC_APP_URL`, `AUTH_TRUST_HOST=true`, and Cloudinary credentials in Vercel environment variables.
4. Set `SEED_DEMO_DATA=false` in production and delete any `[DEMO]` seed items before going live.
5. Run `npx prisma migrate deploy` against the production DB.
6. Run `npm run db:bootstrap-admin` against the production DB to create Deepak Jain's `SUPER_ADMIN` login.
7. Update Store Settings (Business Hours, Delivery Charges, Service Areas, GST/Tax if applicable, Store Policies) from `/admin/settings`.
8. Configure SMTP email provider for password reset emails.
9. Run full Playwright + Vitest checks against staging before pointing the production domain.

---

## Troubleshooting

- **Database connection refused (`P1001`):** Make sure the PostgreSQL Windows service is running (`postgresql-x64-18`) and `DATABASE_URL` matches your PostgreSQL password and port (`5432`).
- **`next-auth` session redirect loop behind proxy:** Verify `AUTH_TRUST_HOST="true"` and `AUTH_URL` matches your exact browser origin.
- **Image upload fails in serverless prod:** Local disk (`public/uploads`) is read-only on Vercel. Configure Cloudinary environment variables for production.
