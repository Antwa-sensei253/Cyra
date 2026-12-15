---
title: CYRA API
emoji: 📄
colorFrom: indigo
colorTo: purple
sdk: docker
app_port: 7860
pinned: false
---

# CYRA API

Django + DRF backend for CYRA, an AI resume builder and ATS job matcher. It runs
on port 7860 with gunicorn, applies migrations and collects static files on
every start, and answers a health check on `/` with
`{"status": "ok", "service": "cyra-api"}`.

The frontend is deployed separately on Vercel and calls this Space through
`VITE_API_URL`.

## Secrets and variables

Set these in **Settings → Variables and secrets** of the Space. Secrets are
injected at runtime; variables are also visible at build time.

| Name | Kind | Notes |
| --- | --- | --- |
| `SECRET_KEY` | secret | Long random string. Required: without it the app falls back to the development key in the repo. |
| `DATABASE_URL` | secret | `postgresql://user:pass@host:5432/dbname?sslmode=require`. Any external Postgres (Neon, Supabase, Render). |
| `GROQ_API_KEY` | secret | Needed by `/api/ai/*`. The rest of the API works without it. |
| `CORS_ALLOWED_ORIGINS` | variable | Comma separated, e.g. `https://cyra.vercel.app`. |
| `CSRF_TRUSTED_ORIGINS` | variable | Comma separated, same values as above plus the Space URL. |
| `FRONTEND_URL` | variable | Vercel URL, used in verification and password reset links. |
| `DEBUG` | variable | Leave unset (defaults to `0`). |
| `EMAIL_HOST_USER` | secret | Optional. Gmail address used to send verification and reset emails. |
| `EMAIL_HOST_PASSWORD` | secret | Optional. Gmail app password for the account above. |

## Storage

The Space's disk is wiped on every restart, so uploaded resumes and profile
images are temporary. Keep the database external and treat stored files as
disposable.
