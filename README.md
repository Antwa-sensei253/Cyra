# CYRA — AI Resume Builder & ATS Job Matcher

Monorepo containing the **CYRA** frontend (`frontend/`, React + Vite + TypeScript + Tailwind CSS) and backend (`backend/`, Django + Django REST Framework + PostgreSQL).

---

## Deployment Guide: Backend (Hugging Face Spaces) & Frontend (Vercel)

This checklist documents the current deployment gaps identified in the repository and the recommended solutions before publishing the backend to **Hugging Face Spaces (Docker)** and the frontend to **Vercel**.

---

## 1. Backend Deployment (Hugging Face Spaces — Docker)

### Issue 1: Port & Container User Mismatch (`backend/Dockerfile`)
- **Problem:** Hugging Face Docker Spaces route external traffic to port `7860` by default (unless `app_port` is configured in the Space `README.md` YAML frontmatter) and run containers as a non-root user (UID `1000`). Currently, `backend/Dockerfile` exposes port `8000`, runs as `root`, and launches the Django development server (`python manage.py runserver 0.0.0.0:8000`) without running database migrations or collecting static files.
- **Recommended Solution:**
  - Create a non-root user (`useradd -m -u 1000 user`) in `backend/Dockerfile` and switch to `USER user`.
  - Expose port `7860` (or set `app_port: 8000` in the HF Space `README.md` YAML metadata).
  - Run `python manage.py migrate --noinput && python manage.py collectstatic --noinput` before starting a production WSGI server on `0.0.0.0:7860`.

### Issue 2: No Production WSGI Server or Static File Serving (`backend/requirements.txt`, `backend/backend/settings.py`)
- **Problem:** `gunicorn` and `whitenoise` are not included in `backend/requirements.txt`, and `STATIC_ROOT` / `WhiteNoiseMiddleware` are not configured in `backend/backend/settings.py`. When `DEBUG = False`, Django will not serve static assets for `/admin/` or `/swagger/`.
- **Recommended Solution:**
  - Add `gunicorn` and `whitenoise` to `backend/requirements.txt`.
  - Configure `STATIC_ROOT = BASE_DIR / "staticfiles"` and add `"whitenoise.middleware.WhiteNoiseMiddleware"` right after `"django.middleware.security.SecurityMiddleware"` in `MIDDLEWARE`.
  - Start the server with `gunicorn backend.wsgi:application --bind 0.0.0.0:7860 --workers 2`.

### Issue 3: Missing Root `/` Health Check Route (`backend/backend/urls.py`)
- **Problem:** `backend/backend/urls.py` defines `/admin/`, `/api/`, `/api/ai/`, `/api/auth/`, `/swagger/`, and `/redoc/`, but has no handler for `/`. Hugging Face Spaces checks `/` to verify that a Docker Space is healthy; a `404` on `/` can leave the Space stuck in a starting/error state.
- **Recommended Solution:**
  - Add a root route in `backend/backend/urls.py` (for example, a lightweight `JsonResponse({"status": "ok"})` health check or a redirect to `/swagger/`).

### Issue 4: External PostgreSQL Database Required (`backend/backend/settings.py`)
- **Problem:** `DATABASES` in `backend/backend/settings.py` is configured for PostgreSQL and strictly requires `DB_NAME`, `DB_USER`, and `DB_PASSWORD` via `get_env_variable(...)`, defaulting `DB_HOST` to `127.0.0.1`. Hugging Face Spaces does not provide a built-in Postgres sidecar container.
- **Recommended Solution:**
  - Provision an external managed PostgreSQL database (such as **Neon** or **Supabase**).
  - Add `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, and `DB_PORT` as **Hugging Face Space Secrets** (and enable SSL options in `DATABASES` if required by your Postgres provider).

### Issue 5: Hardcoded `DEBUG`, `SECRET_KEY`, `FRONTEND_URL`, and Email Env Vars (`backend/backend/settings.py`)
- **Problem:**
  - `SECRET_KEY` and `DEBUG = True` are hardcoded in `backend/backend/settings.py`.
  - `FRONTEND_URL` defaults to `http://localhost:5173`, which breaks email verification and password reset links in production.
  - Switching `DEBUG` to `False` activates `django.core.mail.backends.smtp.EmailBackend` (`smtp.gmail.com:587`), which requires `EMAIL_HOST_USER` and `EMAIL_HOST_PASSWORD`.
  - `GROQ_API_KEY` is read via `get_env_variable('GROQ_API_KEY')` and will crash Django startup if missing.
  - `CORS_ALLOW_ALL_ORIGINS = True` is enabled globally, and `CSRF_TRUSTED_ORIGINS` is not configured.
- **Recommended Solution:**
  - Read `SECRET_KEY` and `DEBUG` from environment variables (`DEBUG = os.getenv("DEBUG", "False").lower() == "true"`).
  - Configure all required **Hugging Face Space Secrets/Variables**:
    - `SECRET_KEY`
    - `DEBUG=False`
    - `GROQ_API_KEY`
    - `FRONTEND_URL=https://<your-vercel-domain>.vercel.app`
    - `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`
    - `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`
  - Configure `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS` from environment variables (including your Vercel URL and `https://<your-space>.hf.space`).

### Issue 6: Space Repository Root Layout
- **Problem:** This repository places Django inside `backend/`, whereas Hugging Face Spaces expects `Dockerfile` and the Space `README.md` (`sdk: docker`) at the root of the Space repository.
- **Recommended Solution:**
  - Push only the `backend/` directory to your Hugging Face Space repository (e.g., via `git subtree push` or a GitHub Actions workflow syncing `backend/` to the Space).

---

## 2. Frontend Deployment (Vercel)

### Issue 1: Missing SPA Fallback Routing (`frontend/vercel.json`)
- **Problem:** There is no `frontend/vercel.json` rewrite rule. Because the frontend uses `react-router-dom` (`BrowserRouter`) for client-side routes (`/demo`, `/features`, `/login`, `/register`, `/dashboard/*`, `/reset-password/:uid/:token`, `/verify-email/:uid/:token`), refreshing or directly opening any non-root route on Vercel will return a `404`.
- **Recommended Solution:**
  - Create `frontend/vercel.json` with a catch-all rewrite to `/index.html`:
    ```json
    {
      "rewrites": [
        { "source": "/(.*)", "destination": "/index.html" }
      ]
    }
    ```

### Issue 2: Monorepo Root Directory & API Base URL (`frontend/src/lib/api-client.ts`)
- **Problem:** `frontend/src/lib/api-client.ts` defaults `API_BASE_URL` to `http://localhost:8000/api` unless `VITE_API_URL` is set at build time, and the frontend lives in the `frontend/` subdirectory.
- **Recommended Solution:**
  - In Vercel Project Settings, set **Root Directory** to `frontend`.
  - Add the environment variable `VITE_API_URL` pointing to your deployed Hugging Face Space API (for example, `https://<your-user>-<your-space>.hf.space/api`), then trigger a fresh Vercel deployment so Vite bakes it into the bundle.
