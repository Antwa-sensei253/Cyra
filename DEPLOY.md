# Deploying CYRA

Backend goes to a Hugging Face Docker Space, frontend to Vercel, the database
stays external (Neon, Supabase, Render, or any Postgres you already have).

Order matters: create the Space and set its database secret before the first
build, then deploy the frontend, then tell the Space which origin to accept.

## 1. Database

Create a Postgres database and copy its connection string:

```
postgresql://user:password@host:5432/dbname?sslmode=require
```

The container runs `manage.py migrate` on every start, so tables are created on
the first boot.

## 2. Backend on Hugging Face Spaces

1. huggingface.co/new-space: name it `cyra-api`, SDK **Docker**, hardware
   **CPU basic**, visibility your choice.
2. Open **Settings → Variables and secrets** and add these *before* you push
   code, so the first boot has a database to migrate:

| Name | Kind | Value |
| --- | --- | --- |
| `SECRET_KEY` | secret | long random string |
| `DATABASE_URL` | secret | connection string from step 1 |
| `GROQ_API_KEY` | secret | your Groq key, needed by `/api/ai/*` |

   `EMAIL_HOST_USER` and `EMAIL_HOST_PASSWORD` are optional (Gmail address plus
   app password) and only affect verification and password-reset mail.
   Leave `DEBUG` unset.

3. Copy the Space's direct URL from the Space page (menu **⋯ → Embed this
   Space**). It looks like `https://<hf-username>-cyra-api.hf.space`.
4. Push the backend as the Space repo. A Docker Space builds the `Dockerfile`
   at the root of its repo, so the Space repo holds the *contents* of
   `backend/`, not the monorepo:

```bash
git clone https://huggingface.co/spaces/<hf-username>/cyra-api
cd cyra-api

# copy the backend files in, without local secrets or build junk
rsync -a \
  --exclude '.env' \
  --exclude '__pycache__' \
  --exclude 'db.sqlite3' \
  --exclude 'staticfiles' \
  --exclude 'media' \
  /path/to/Cyra/backend/ ./

git add -A
git commit -m "CYRA backend for Hugging Face Spaces"
git push
```

   When git asks for credentials, use your Hugging Face username and an access
   token with **write** role as the password (huggingface.co/settings/tokens).
   On Windows, copy the contents of `backend\` into the clone with Explorer or
   `xcopy /E /I backend cyra-api` instead of `rsync`.

5. Watch the build log on the Space page. The first build takes a few minutes.
6. Check it:

```bash
curl https://<hf-username>-cyra-api.hf.space/
# {"status": "ok", "service": "cyra-api"}
```

## 3. Frontend on Vercel

1. Vercel → **Add New → Project** → import the GitHub repo
   `Antwa-sensei253/Cyra`.
2. Set **Root Directory** to `frontend` (Edit next to Root Directory). Vercel
   then detects Vite, runs `npm run build` and serves `dist`.
3. Add an environment variable for Production (and Preview if you want it):

```
VITE_API_URL = https://<hf-username>-cyra-api.hf.space/api
```

   No trailing slash: the client appends `/auth/login/`, `/resumes/` and so on.
   The value is baked in at build time, so any change needs a redeploy.

4. Deploy. `frontend/vercel.json` sends unknown paths to `index.html`, so
   routes like `/dashboard/analysis` survive a refresh.
5. Back on the Space, add the Vercel domain to these variables, then restart
   the Space:

| Name | Kind | Value |
| --- | --- | --- |
| `FRONTEND_URL` | variable | `https://<your-project>.vercel.app` |
| `CORS_ALLOWED_ORIGINS` | variable | `https://<your-project>.vercel.app` |
| `CSRF_TRUSTED_ORIGINS` | variable | `https://<your-project>.vercel.app,https://<hf-username>-cyra-api.hf.space` |

   Several origins are comma separated, no spaces needed.

## 4. Smoke test

1. `https://<hf-username>-cyra-api.hf.space/` returns the JSON health check.
2. `https://<hf-username>-cyra-api.hf.space/api/auth/login/` returns 405 for a
   GET (the route exists) rather than 404.
3. On the Vercel site: register, log in, open `/dashboard`, then hard-refresh
   on `/dashboard/analysis` (must not 404).
4. With the app open, check the browser console for CORS errors. If there are
   any, `CORS_ALLOWED_ORIGINS` does not exactly match the origin in the address
   bar (scheme included, no trailing slash).
5. Run one AI action. A 500 that mentions `GROQ_API_KEY` means the secret is
   missing or the Space was not restarted after adding it.

## Notes

- Uploaded resumes and profile images are written to the Space's disk, which is
  wiped on every restart. The database rows survive; the files do not. Durable
  file storage needs an external bucket.
- Static files (admin, Swagger) are collected at start and served by WhiteNoise.
- `/swagger/` and `/admin/` work on the Space URL. Create the admin user once
  from the Space's terminal: `python manage.py createsuperuser`.
- Opening the Space page on huggingface.co shows a blank frame, because Django
  sends `X-Frame-Options: DENY` and the Space page embeds the app in an iframe.
  Use the direct `.hf.space` URL. The Vercel frontend is unaffected: it calls
  the API with `fetch`, not inside a frame.
