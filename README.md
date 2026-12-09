# 🌾 KrishiDhara

**KrishiDhara** is a full-stack agricultural services and marketplace platform connecting **Farmers**, **Agricultural Labourers**, **Crop Dealers**, and **Admins** across India. Built on the MERN stack with passwordless OTP authentication, location-aware job/crop feeds, mutual completion tracking, multi-language localization, and containerized Docker deployment.

---

## Key Features

- **Passwordless OTP Authentication** — Email-based registration & login (`crypto.randomInt` CSPRNG, `bcryptjs` hashed OTPs, 5-min expiry, 5-attempt limit, 60s resend cooldown)
- **4 User Roles & RBAC** — Farmer, Labour, Dealer, and Admin (`authenticateUser` + `authorizeRoles` enforced server-side)
- **Farmer Labour Post Feed ("Post")** — Social-feed style composer for posting labour requirements (`workType`, worker count, daily wage, start date, urgency, farm location)
- **Labour Job Discovery ("Get Job")** — Location-aware feed prioritizing nearby jobs with skill filters, search, and direct job applications
- **Dealer Buying Needs & Farmer Discovery** — Dealers post crop buying needs (`crop`, quantity, expected price, delivery area); Farmers browse active posts filtered by area
- **2-Step Mutual Completion & Star Ratings** — Both parties confirm completion on Hiring / Purchase transactions before unlocking 1–5 integer star ratings
- **Help & Support / Admin Governance** — Complaint & report workflow (`KD-YYYYMMDD-...`) and Admin dashboard (`stats`, user status toggling, rating analytics)
- **Cascading Location Selector** — State → District → Taluka → Village master API
- **Multi-Language Support (`i18next`)** — English, Hindi (`hi`), Marathi (`mr`), Gujarati (`gu`), and Tamil (`ta`)
- **Avatar Uploads** — Profile picture upload via `multer` (JPG/JPEG/PNG/WEBP, 5 MB limit)
- **Dockerized Single-Container Production Build** — Multi-stage `dockerfile` bundling React + Vite behind Nginx alongside the Express API, published on Docker Hub (`pratiksathe07/krishidhara:latest`)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + Vite 8 + Tailwind CSS v3 + Framer Motion + Lucide React |
| Routing & Forms | React Router v7 + React Hook Form |
| Localization | `i18next` + `react-i18next` + `i18next-browser-languagedetector` |
| HTTP & Notifications | Axios (`withCredentials: true`) + `react-hot-toast` |
| Backend | Node.js (v24) + Express v5 |
| Database | MongoDB Atlas + Mongoose v9 |
| Authentication & Security | JWT (HTTP-only cookies), Helmet, CORS, `express-rate-limit`, `bcryptjs` |
| Email & Uploads | Nodemailer / Resend SDK + Multer |
| Containerization | Docker (multi-stage `node:22-alpine` + Nginx reverse proxy) |

---

## Project Structure

```text
KrishiDhara/
├── dockerfile                            ← Multi-stage build (Vite dist + Express + Nginx)
├── STQA_Testing_Report_KrishiDhara.txt   ← Complete 15-practical STQA testing documentation
├── requirement.txt
├── client/                               ← React + Vite frontend
│   └── src/
│       ├── components/                   ← ProtectedRoute, LocationSelector, ratings, dealer/farmer modals, ui/
│       ├── constants/                    ← roles.js, labourSkills.js, dealerProducts.js, supportCategories.js
│       ├── context/AuthContext.jsx       ← Cookie-based global auth state
│       ├── locales/                      ← en, hi, mr, gu, ta translation JSONs
│       ├── pages/
│       │   ├── auth/                     ← Login, 3-step Register
│       │   ├── farmer/                   ← FarmerDashboard, FarmerPostFeed, HireLabour, DealerRequirements, ViewDealers
│       │   ├── labour/                   ← LabourDashboard, GetJob, FindWork, LabourTransactionsPanel
│       │   ├── dealer/                   ← DealerDashboard, DealerPostFeed, DealerProfile, DealerTransactionsPanel
│       │   ├── admin/                    ← AdminDashboard, AdminRatingStats, ReportsComplaints
│       │   └── support/                  ← HelpSupportPage
│       └── services/                     ← api.js + module service wrappers
└── server/                               ← Express v5 backend
    ├── app.js                            ← Global middlewares, security headers, route mounts, error handler
    ├── server.js                         ← MongoDB connection + HTTP listener
    ├── config/                           ← db.js, env.js
    ├── constants/                        ← roles.js, labourSkills.js, dealerProducts.js
    ├── controllers/                      ← auth, admin, complaint, dealer, labourHiring, labourRequirement, location, purchaseTransaction, rating, user
    ├── data/locations.json               ← Cascading location master data
    ├── middleware/                       ← authenticate.js, authorize.js, errorHandler.js, uploadMiddleware.js
    ├── models/                           ← User, OtpVerification, LabourRequirement, LabourHiring, PurchaseRequirement, PurchaseTransaction, Rating, Complaint
    ├── routes/                           ← Express REST routers mounted under /api/*
    ├── services/emailService.js          ← OTP email delivery
    └── utils/                            ← otp.js, jwt.js, AppError.js, ratingStats.js, transactionCompletion.js
```

---

## Environment Setup (`server/.env`)

Copy `server/.env.example` to `server/.env` and configure your values (matching `server/config/env.js`):

```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/krishidhara
JWT_SECRET=your_minimum_32_char_jwt_secret_here
JWT_EXPIRES_IN=7d
VERIFICATION_TOKEN_SECRET=another_minimum_32_char_secret_here
VERIFICATION_TOKEN_EXPIRES_IN=10m
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM=KrishiDhara <your_gmail@gmail.com>
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
```

---

## Running with Docker (Recommended)

KrishiDhara is packaged as a single production container (`node:22-alpine` + Nginx on port `5173` + Express on port `5000`) and published on Docker Hub at **`pratiksathe07/krishidhara`**.

### Option 1: Pull & Run from Docker Hub

```powershell
docker pull pratiksathe07/krishidhara:latest
docker run -d --name krishidhara-app -p 5173:5173 --env-file server/.env -v krishidhara_uploads:/app/server/uploads pratiksathe07/krishidhara:latest
```

### Option 2: Build Locally from `dockerfile`

```powershell
docker build -f dockerfile -t krishidhara .
docker run -d --name krishidhara-app -p 5173:5173 --env-file server/.env -v krishidhara_uploads:/app/server/uploads krishidhara
```

Then verify in your terminal & browser:
- Logs: `docker logs -f krishidhara-app`
- Frontend: `http://localhost:5173`
- API Health: `http://localhost:5173/api/health`

---

## Running Locally (Without Docker)

### Backend (`server/`)

```powershell
cd server
npm install
npm run dev     # Starts nodemon server on http://localhost:5000
```

### Frontend (`client/`)

```powershell
cd client
npm install
npm run dev     # Starts Vite dev server on http://localhost:5173 (proxies /api -> :5000)
```

---

## API Overview

| Prefix | Router | Purpose |
|---|---|---|
| `/api/health` | `app.js` | Health check (`200 OK`) |
| `/api/auth` | `authRoutes.js` | Registration OTP (3 steps), Login OTP, `/logout`, `/me` |
| `/api/locations` | `locationRoutes.js` | States, Districts, Talukas, Villages lookup |
| `/api/users` | `userRoutes.js` | Browse labours/dealers, profile & avatar upload |
| `/api/labour-requirements` | `labourRequirementRoutes.js` | Farmer labour posts CRUD, status toggle, community/job feed |
| `/api/labour-hirings` | `labourHiringRoutes.js` | Job applications, accept/reject, 2-step mutual completion |
| `/api/dealer` | `dealerRoutes.js` | Dealer crop purchase requirements CRUD & farmer discovery feed |
| `/api/purchase-transactions` | `purchaseTransactionRoutes.js` | Crop sale transactions & 2-step mutual completion |
| `/api/ratings` | `ratingRoutes.js` | Star-only ratings (1–5) & rating summaries |
| `/api/complaints` | `complaintRoutes.js` | Help & support complaints / reports |
| `/api/admin` | `adminRoutes.js` | Admin stats, user status management, rating monitoring |

---

## Testing & Quality Assurance (STQA)

All 15 SC3404 STQA practicals have been documented and verified non-destructively in [STQA_Testing_Report_KrishiDhara.txt](./STQA_Testing_Report_KrishiDhara.txt):

- **Unit Testing & Coverage (`node --test --experimental-test-coverage`):** 9 / 9 unit tests passed (`99.60%` lines, `92.41%` branches, `100.00%` functions across tested utilities & RBAC middleware)
- **HTTP Integration & Black-Box Suite (EP, BVA, Decision Table):** All executed route, auth guard (`401`/`403`), 4-level location, `experienceYears` (`0–60`), and rating (`1–5`) validation checks passed
- **Frontend Linting & Bundle:** `oxlint` scanned 81 files with `0` errors (`134` warnings); `vite build` bundled 2,443 modules in `7.66s`

---

## Security Checklist

- [x] Helmet HTTP security headers
- [x] CORS restricted to `CLIENT_URL` with credentials support
- [x] Global + OTP-specific IP rate limiting (`express-rate-limit`)
- [x] Server-side validation + Mongoose schema constraints
- [x] OTPs generated via `crypto.randomInt` and stored only as `bcryptjs` hashes with 30-minute TTL auto-cleanup
- [x] JWT stored in HTTP-only cookies (never `localStorage`)
- [x] Role-based access control (`farmer`, `labour`, `dealer`, `admin`) enforced in backend middleware
- [x] Secrets kept strictly out of source control and Docker image layers

---

## License

MIT
