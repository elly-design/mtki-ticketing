# Deploy: MongoDB Atlas + Railway + Vercel

Demo stack: **Atlas** (DB) → **Railway** (Express API) → **Vercel** (Vite frontend). Keep `MPESA_MOCK=true` until Daraja is ready.

## 1. MongoDB Atlas

1. Create a free **M0** cluster at [cloud.mongodb.com](https://cloud.mongodb.com).
2. **Database Access** → add a user (save username/password).
3. **Network Access** → **Add IP Address** → `0.0.0.0/0` (demo; tighten later).
4. **Connect** → **Drivers** → copy the SRV URI, replace `<password>`, and append the DB name:

```text
mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/moledecc?retryWrites=true&w=majority
```

## 2. Railway (API)

1. Push this repo to GitHub (if it is not already).
2. [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub**.
3. Select the repo. Set **Root Directory** to `backend`.
   In the service settings, also set (do not rely on `railway.toml`, see below):
   - **Builder**: Railpack (the default)
   - **Start Command**: `npm start`
   - **Healthcheck Path**: `/api/health`
4. Add variables (Variables tab):

| Variable | Value |
|----------|--------|
| `MONGODB_URI` | Atlas SRV URI from step 1 |
| `JWT_SECRET` | **required** — output of `openssl rand -hex 32` |
| `ADMIN_USERNAME` | `admin` |
| `ADMIN_PASSWORD` | **required** — new strong password, set **before the first deploy** |
| `CORS_ORIGIN` | `https://YOUR_VERCEL_DOMAIN` (add after Vercel deploy; comma-separate local if needed) |
| `BOOK_STOCK` | `1000` (total copies for sale) |
| `MPESA_MOCK` | `true` |
| `NODE_ENV` | `production` |

5. Generate a public domain (**Settings** → **Networking** → **Generate Domain**).
6. Confirm health: `https://YOUR_RAILWAY_DOMAIN/api/health` → `{"ok":true,...}`.

`PORT` is injected automatically.

The API refuses to start if `JWT_SECRET` or `ADMIN_PASSWORD` is missing or uses a value published in this repo. `ADMIN_PASSWORD` is only read when the admin user is first created; changing it later does not change the login.

**About `backend/railway.toml`:** Railway does not look for it inside the Root Directory, and it has deprecated config files (existing ones work for legacy services until 2027-01-01). Use the dashboard settings above instead.

## 3. Vercel (frontend)

1. [vercel.com](https://vercel.com) → **Add New Project** → import the same GitHub repo.
2. Framework: **Vite**. Root: repo root (not `backend`).
3. Environment variable:

| Variable | Value |
|----------|--------|
| `VITE_API_URL` | `https://YOUR_RAILWAY_DOMAIN` (no trailing slash, no `/api`) |

4. Deploy. Note the production URL (e.g. `https://moledecc.vercel.app`).
5. Go back to Railway and set:

```text
CORS_ORIGIN=https://YOUR_VERCEL_DOMAIN
```

Redeploy the API (or restart) so CORS picks up the frontend origin. For preview deploys, append more origins:

```text
CORS_ORIGIN=https://your-app.vercel.app,https://your-app-git-main-xxx.vercel.app
```

## 4. Smoke check

1. Open the Vercel URL → Home loads.
2. `/book` → complete checkout → mock M-Pesa should confirm in a few seconds.
   While `MPESA_MOCK=true`, every page shows a "DEMO SITE" banner.
3. `/admin` → sign in with Railway `ADMIN_*` credentials.
4. `GET /api/health` on Railway still returns ok.

## Local vs production

| | Local | Production |
|--|--------|------------|
| Frontend | `npm run dev` | Vercel |
| API | `npm run dev:api` | Railway |
| DB | local Mongo or Atlas | Atlas |
| `VITE_API_URL` | unset (Vite proxies `/api`) | Railway URL |
| `CORS_ORIGIN` | `http://localhost:5173` | Vercel URL(s) |

## Notes

- `VITE_*` vars are baked in at **build** time — change `VITE_API_URL` → redeploy Vercel.
- Do not commit real `.env` files (already gitignored).
- **Do not set `MPESA_MOCK=false` yet.** The M-Pesa callback is not verified, so anyone can forge a successful payment. Confirm each payment with Safaricom and check the amount first.
- Real M-Pesa, once that is fixed: set `MPESA_MOCK=false`, fill Daraja keys, set `MPESA_CALLBACK_URL=https://YOUR_RAILWAY_DOMAIN/api/webhooks/mpesa`.
