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
4. Add variables (Variables tab):

| Variable | Value |
|----------|--------|
| `MONGODB_URI` | Atlas SRV URI from step 1 |
| `JWT_SECRET` | long random string |
| `ADMIN_USERNAME` | `admin` |
| `ADMIN_PASSWORD` | strong password |
| `CORS_ORIGIN` | `https://YOUR_VERCEL_DOMAIN` (add after Vercel deploy; comma-separate local if needed) |
| `MPESA_MOCK` | `true` |
| `NODE_ENV` | `production` |

5. Generate a public domain (**Settings** → **Networking** → **Generate Domain**).
6. Confirm health: `https://YOUR_RAILWAY_DOMAIN/api/health` → `{"ok":true,...}`.

Railway uses [`backend/railway.toml`](backend/railway.toml) (`npm start`, healthcheck `/api/health`). `PORT` is injected automatically.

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
- Real M-Pesa later: set `MPESA_MOCK=false`, fill Daraja keys, set `MPESA_CALLBACK_URL=https://YOUR_RAILWAY_DOMAIN/api/webhooks/mpesa`.
