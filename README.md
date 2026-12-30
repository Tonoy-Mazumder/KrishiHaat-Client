# KrishiHaat — Farm-to-Home Harvest Pre-Order Platform

**Client repository:** [Tonoy-Mazumder/KrishiHaat-Client](https://github.com/Tonoy-Mazumder/KrishiHaat-Client)  
**Server repository:** [Tonoy-Mazumder/KrishiHaat-Server](https://github.com/Tonoy-Mazumder/KrishiHaat-Server)

> Live frontend URL: **Pending Deployment**  
> Production API URL: **Pending Deployment**

KrishiHaat connects urban Bangladeshi households directly with verified farmer groups and regional harvest operators through transparent, batch-based pre-orders. Buyers explore upcoming harvest batches, pre-order seasonal produce, and pay securely via Stripe. Operators manage their harvest batches and incoming orders. Administrators verify operators, manage crops and batches, and monitor platform-wide transactions.

---

## Project Purpose

KrishiHaat is a farm-to-home marketplace built around **upcoming-harvest pre-orders**:

- **Farmer groups / operators** list harvest batches (crop, district, harvest date, quantity, price).
- **Buyers** browse batches, pre-order a quantity, and pay securely.
- **Administrators** verify operators, manage crops and batches, and monitor all platform transactions.

The business model is built on pre-ordering produce before harvest, eliminating middlemen and ensuring fair prices for farmers while delivering fresh produce to buyers.

---

## Key Features

### Public Marketplace
- Browse open harvest batches with search, category/district filters, and pagination.
- Batch details page with full pricing, inventory, and order form.
- Sold-out and status-aware batch display.

### Authentication & Roles
- Email/password sign-up and sign-in via BetterAuth.
- Role-based access: Buyer (`user`), Operator (`operator`), Admin (`admin`).
- JWT Bearer tokens (15-minute expiry) for API requests.
- Role-based navigation and dashboard routing.

### Buyer Features
- Place pre-orders with quantity, phone, address, and district.
- Stripe Checkout payment integration.
- Order and payment history.
- Gemini AI Harvest Assistant (Buyer-only).
- Profile management (name, image, phone, district, address).

### Operator Features
- Create, edit, and delete harvest batches.
- Update batch status (open → dispatched → delivered; cancel).
- View received orders per batch.
- Operator statistics (batches, kg sold, revenue).
- Requires admin verification for restricted actions.

### Admin Features
- User management and operator verification.
- Crop management (CRUD, activate/deactivate).
- Batch administration with status/category/district filters.
- Transaction monitoring.
- Platform statistics (users, batches, orders, revenue).
- Payment status distribution.

### Profile Management
- View and edit name, image, phone, district, address, farm name.
- Role-aware editable fields.

### Gemini AI Harvest Assistant
- Buyer-only AI chat powered by Google Gemini (`@google/genai`).
- Server-side integration; API key never exposed to client.
- **Note:** A valid Gemini API quota and server configuration are required. If quota is exhausted, the API returns HTTP 429.

---

## Technology Stack

### Client

| Category | Package | Version |
|---|---|---|
| Framework | next | 16.5.3 |
| UI | react / react-dom | 19.3.1 |
| Language | typescript | ^5 |
| Styling | tailwindcss | 4.3.3 |
| Components | radix-ui | ^1.10.0 |
| Components | shadcn | ^4.24.1 |
| Utilities | class-variance-authority | ^0.7.1 |
| Utilities | cn | ^0.5.2 |
| Utilities | lucide-react | ^1.96.0 |
| Animation | motion | ^15.0.4 |
| Animation | tw-animate-css | ^1.5.0 |
| Build | @tailwindcss/turbopack | 4.3.3 |
| Linting | eslint / eslint-config-next | ^10 / 16.5.3 |
| Types | @types/node / @types/react / @types/react-dom | ^20 / ^19 / ^19 |

### Server

| Category | Package | Version |
|---|---|---|
| Framework | express | ^5.3.0 |
| Database | mongoose | ^9.13.6 |
| Auth | better-auth | ^1.7.32 |
| Auth | @better-auth/mongo-adapter | ^1.7.32 |
| Payments | stripe | ^23.4.0 |
| AI | @google/genai | ^3.12.0 |
| JWT | jsonwebtoken | ^9.0.3 |
| CORS | cors | ^2.8.6 |
| Config | dotenv | ^18.0.10 |
| Runtime | tsx | ^4.23.16 |
| Types | typescript | ^7.1.2 |
| Types | @types/express / @types/cors / @types/jsonwebtoken / @types/node | ^5.0.6 / ^2.8.19 / ^9.0.10 / ^26.6.12 |

### Design System
- **Jost** — display and section headings
- **Instrument Sans** — body copy, tables, forms
- **Source Code Pro** — batch IDs, order codes, tabular reference numbers
- Warm cream + deep forest green palette (light mode only)

---

## Architecture

### Repository Separation
- **Client** (`KrishiHaat-Client`): Next.js App Router frontend.
- **Server** (`KrishiHaat-Server`): Express.js REST API backend.

### Backend Structure
```
server/src/
├── config/        # Database, auth, environment
├── modules/       # Feature modules (route → controller → service → model)
│   ├── auth/
│   ├── user/
│   ├── batch/
│   ├── crop/
│   ├── order/
│   ├── payment/
│   ├── admin/
│   ├── operator/
│   └── ai/
├── middleware/    # verifyToken, verifyOperator, verifyAdmin
└── server.ts      # Entry point
```

### Authentication Architecture
1. User signs in via BetterAuth (session cookie).
2. Client calls `POST /api/users/jwt` to receive a 15-minute app JWT.
3. JWT stored in `localStorage` under `kh_token`.
4. API client attaches `Authorization: Bearer <token>` to all requests.
5. Server middleware verifies JWT and enforces role-based access.

### Client Structure
```
src/
├── app/
│   ├── page.tsx              # Landing page
│   ├── layout.tsx            # Root layout (fonts, navbar, footer)
│   ├── globals.css           # Design tokens (Tailwind v4)
│   ├── batches/              # Public batch listing & details
│   ├── dashboard/            # Role-based dashboards
│   │   ├── buyer/
│   │   ├── operator/
│   │   └── admin/
│   ├── profile/              # User profile
│   ├── ai/                   # Gemini AI assistant
│   ├── login/ & register/    # Auth pages
│   └── payment/              # Payment result pages
├── components/
│   ├── ui/                   # Shared UI components
│   └── auth-provider.tsx     # Auth context
└── lib/
    ├── api.ts                # API client
    ├── auth.ts               # Auth helpers
    └── hooks.ts              # useDebounce
```

---

## Application Roles

### Buyer (`user`)
- Browse and search harvest batches.
- Place pre-orders.
- View own orders and payment history.
- Use Harvest Assistant (AI chat).
- Manage permitted profile fields (name, image, phone, district, address).

### Operator (`operator`)
- Manage own harvest batches (create, edit, delete).
- View received orders per batch.
- Update batch status (open → dispatched → delivered; cancel).
- View operator statistics.
- Requires admin verification for restricted actions.

### Admin (`admin`)
- Manage users and verify operators.
- Manage crops (CRUD, activate/deactivate).
- Manage all batches and transactions.
- View platform statistics and payment distribution.

---

## Screenshots

Screenshots are not currently included in the repository. To add them, place images in a `screenshots/` directory and reference them here.

---

## Local Installation and Setup

### 1. Clone both repositories

```bash
git clone https://github.com/Tonoy-Mazumder/KrishiHaat-Client.git
git clone https://github.com/Tonoy-Mazumder/KrishiHaat-Server.git
```

### 2. Install dependencies

```bash
# Client
cd KrishiHaat-Client
npm install

# Server
cd ../KrishiHaat-Server/server
npm install
```

### 3. Configure backend environment

```bash
cd KrishiHaat-Server/server
cp .env.example .env
```

Edit `.env` with your values (see Environment Variables section).

### 4. Configure client environment

```bash
cd KrishiHaat-Client
echo "NEXT_PUBLIC_API_URL=http://localhost:5000" > .env.local
```

### 5. Start MongoDB

MongoDB must run as a **replica set** (required for multi-document transactions):

```bash
mongod --replSet rs0 --port 27017
```

Then initialize the replica set:

```bash
mongosh --eval "rs.initiate()"
```

### 6. Start the backend

```bash
cd KrishiHaat-Server/server
npm run dev
```

Server runs at `http://localhost:5000`.

### 7. Start the frontend

```bash
cd KrishiHaat-Client
npm run dev
```

Frontend runs at `http://localhost:3000`.

### 8. Seed demo data (optional)

```bash
cd KrishiHaat-Server/server
npm run seed -- --confirm
```

---

## Environment Variables

### Client

| Variable | Purpose | Example |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API base URL | `http://localhost:5000` |

### Server

| Variable | Purpose | Required |
|---|---|---|
| `PORT` | Server port | Yes |
| `CORS_ALLOWED_ORIGINS` | Allowed CORS origins | Yes |
| `MONGODB_URI` | MongoDB connection string (replica set) | Yes |
| `BETTER_AUTH_SECRET` | BetterAuth secret (≥32 chars) | Yes |
| `BETTER_AUTH_URL` | BetterAuth base URL | Yes |
| `TRUSTED_ORIGINS` | Trusted origins for auth | Yes |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | Optional |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | Optional |
| `JWT_SECRET` | App JWT signing secret (≥32 chars) | Yes |
| `GEMINI_API_KEY` | Google Gemini API key (server-side only) | For AI features |
| `PAYMENT_GATEWAY` | Payment gateway (stripe) | For payments |
| `PAYMENT_STRIPE_ENABLED` | Enable Stripe payments | For payments |
| `STRIPE_SECRET_KEY` | Stripe secret key | For payments |
| `FRONTEND_URL` | Frontend URL for redirects | For payments |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook secret | For webhooks |
| `SERVER_PUBLIC_URL` | Public server URL | For webhooks |

**Gemini API keys must remain server-side only.** Never expose them in client code or environment files.

---

## Available Commands

### Client

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Build production bundle |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

### Server

| Command | Description |
|---|---|
| `npm run dev` | Start development server (watch mode) |
| `npm run build` | Compile TypeScript |
| `npm run start` | Start production server |
| `npm run seed` | Seed demo data (`--confirm` required) |
| `npm run test` | Run test suite |

---

## Demo/Admin Credentials

The seed script creates the following demo accounts (all use the same password):

| Role | Email | Password |
|---|---|---|
| Admin | `admin@krishihaat.com` | `Password123` |
| Operator | `operator1@farm.com` | `Password123` |
| Operator | `operator2@agri.com` | `Password123` |
| Buyer | `buyer1@gmail.com` | `Password123` |

> **For local evaluation only.** These are demo credentials created by the seed script. Never use these in production.

If the seed script has not been run, demo credentials are not available. Run `npm run seed -- --confirm` to create them.

---

## Payment and AI Configuration

### Stripe
- Stripe is integrated for Checkout Session creation.
- `PAYMENT_STRIPE_ENABLED=false` by default. Enable only with a valid Stripe account.
- Bangladesh is not currently a supported Stripe merchant-account country. Live payments require a verified Stripe account in a supported country.
- Secret keys must remain server-side only.
- Webhook verification requires `STRIPE_WEBHOOK_SECRET`.

### Gemini AI
- Integrated via `@google/genai` on the server.
- `GEMINI_API_KEY` must be set in the server `.env`.
- The assistant is Buyer-only (`role === "user"`).
- **Quota limitation:** Free-tier Gemini API keys may exhaust quota. When quota is exhausted, the API returns HTTP 429. A valid API key with sufficient quota is required for real-time responses.

---

## Testing and Verification

### Backend Tests
```bash
cd KrishiHaat-Server/server
npm run test
```

The backend test suite contains **103 tests** covering authentication, batches, orders, payments, admin, operator, crops, profile, and AI endpoints.

### Frontend Verification
```bash
cd KrishiHaat-Client
npx tsc --noEmit
npm run build
git diff --check
```

All commands pass with zero errors.

---

## Security Notes

- **Environment files** (`.env`, `.env.local`) are never committed. They contain secrets.
- **JWT tokens** expire in 15 minutes. Re-authentication is required after expiry.
- **Role authorization** is enforced server-side via `verifyToken`, `verifyOperator`, and `verifyAdmin` middleware.
- **Protected profile fields** (email, role, verification status) cannot be modified via the profile API.
- **Gemini API key** stays on the server. Never exposed to the client.
- **Stripe secrets** (secret key, webhook secret) are server-side only.
- **Payment webhook** signature verification requires `STRIPE_WEBHOOK_SECRET`.
- **MongoDB** must run as a replica set for transaction safety (Stripe webhook idempotency, refund reservations).

---

## Project Status

### Implemented & Verified
- ✅ Backend API: 6+ endpoints (auth, users, batches, orders, payments, admin, operator, crops, AI)
- ✅ Frontend: All screens (homepage, batch listing/details, buyer/operator/admin dashboards, profile, AI assistant)
- ✅ Authentication: BetterAuth + JWT Bearer flow
- ✅ Stripe Checkout integration
- ✅ Gemini AI integration (Buyer-only)
- ✅ Design system: Tailwind v4 tokens, Jost/Instrument Sans/Source Code Pro fonts
- ✅ TypeScript: Zero errors (`tsc --noEmit`)
- ✅ Build: Production build succeeds
- ✅ Backend tests: 103/103 passing

### External Configuration Required
- ⚠️ Gemini API key with sufficient quota (free-tier may be exhausted)
- ⚠️ Stripe account in a supported merchant country (Bangladesh not supported)
- ⚠️ MongoDB replica set for transactions

### Deployment Status
- **Frontend:** Pending Deployment
- **Backend:** Pending Deployment

---

## License

MIT