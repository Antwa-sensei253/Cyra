# CYRA

An AI resume platform. You build a resume, check how an ATS will read it, and score it against a job description before you apply.

Live at [cyra-self.vercel.app](https://cyra-self.vercel.app). The frontend runs on Vercel, the API on a Hugging Face Space, the database on Neon.

Two parts: a Django REST API (`backend/`) and a React + TypeScript app (`frontend/`). Every AI feature goes through Groq's chat completions API.

## What it does

- **Accounts.** Email + password signup, token login, email verification, password reset, password change, account deletion.
- **Resume builder.** Structured editor for personal details, summary, work experience, education and skills. Content is stored as JSON per resume, so one account can keep several versions. Export to PDF happens in the browser.
- **AI writing.** Generate a whole resume from your details, or rewrite one section at a time (summary, experience, skills, achievements, certificates). For work experience it also pulls out the job title, company and dates from the text.
- **ATS analysis.** Upload a PDF (or reuse a saved resume) and get a 0–100 score, four sub-scores (structure, keywords, formatting, content), a list of issues by severity, and suggestions. The response also carries course lists for the predicted field and two resume videos plus two interview videos. None of that last part is a model call: the courses are static tables in `backend/ai/services/Courses.py`, the videos are sampled at random from lists in the ATS service.
- **Job matcher.** Paste a job description and get a match score, a breakdown across keywords, skills, experience and education, which keywords matched and which are missing, and per-section suggestions.
- **Profile.** Name, phone, location, LinkedIn, website, education history, preferences and AI settings.
- **English / Arabic UI toggle.**

## Stack

**Backend**
- Django 4.2.7, Django REST Framework 3.14
- PostgreSQL (psycopg2)
- DRF token auth with a 1-hour expiry (`auth/authentication.py`)
- drf-yasg for Swagger and ReDoc
- pdfminer.six to pull text out of PDFs, NLTK for text handling
- WhiteNoise for static files, gunicorn in production

**Frontend**
- React 18 + TypeScript, Vite 5
- Tailwind CSS with shadcn/ui (Radix primitives)
- React Router 6, TanStack Query, axios
- react-hook-form + zod for forms
- framer-motion for page transitions, html2pdf.js for PDF export
- Vitest for tests

**AI**
- Groq chat completions (`https://api.groq.com/openai/v1/chat/completions`), model `llama-3.3-70b-versatile` by default. Both are overridable from settings.
- Groq is the only provider. There is no second vendor behind it: if the key is missing or Groq is unreachable, the AI endpoints fail and nothing else answers.

**Runtime**
- A Dockerfile per service and a `docker-compose.yml` with frontend, backend and a Postgres 15 container, for local work.

## How the AI layer works

Everything goes through one class: `backend/ai/services/llm_service.py`. `call_llm_api(prompt, system_prompt, temperature, max_tokens)` posts to Groq with a system prompt that tells the model to answer in JSON only, and returns the raw text. Parsing is the caller's problem. The class raises on construction if `GROQ_API_KEY` is empty, so a missing key surfaces as a clear error from the AI endpoints instead of a crash at startup.

Models do not reliably return clean JSON, so `_extract_clean_json` repairs the response before anything tries to parse it:

1. Try `json.loads` as-is, with `strict=False` so literal newlines inside strings pass.
2. Balance the brackets and try again.
3. Strip ```json fences and take the text between the first `{` and the last `}`.
4. Balance again, then give up and return the raw text.

On top of that, each service has its own last resort. `resume_generator.py` falls back to pulling `"enhanced": "..."` out with a regex. `job_matcher.py` returns an error object with `match_score: 0` and no recommendations.

The ATS check has two paths, and this is the fallback that actually matters in practice:

- `analysis_type=normal` is deterministic, no model involved. It detects sections by keyword and scores them with weights that depend on experience level (for someone with experience: Experience 55, Skills 20, Education 10, Certifications 5, Objective 5, Achievements 3, Projects 2; for an entry-level candidate: Education 25, Skills 25, Projects 20, Internship 15, Objective 5, Certifications 5, Achievements 5). It matches skills against per-field keyword lists, scores keyword coverage as found/total for the predicted field, and deducts for tabs, double spaces, missing numbers in the experience section, missing coursework, word count outside 200–700, and missing email or phone.
- `analysis_type=enhanced` sends the resume text to Groq and asks for the score, the four sub-scores, issues and suggestions as JSON. The frontend defaults to this one.

So if Groq is unreachable or the key is missing, `normal` still returns a real score. `enhanced` returns an error.

Prompts live next to the code that uses them: `parse` (raw PDF text → structured resume JSON), `generate` (profile data → sections), `enhance` (one section → rewritten section), `ats` (enhanced analysis), `job_match` (resume + job description → match report).

AI endpoints are throttled under the `ai_requests` scope at 10 requests per day per user (`DEFAULT_THROTTLE_RATES` in settings).

## API

All routes are under `/api/`. Docs at `/swagger/` and `/redoc/`, Django admin at `/admin/`, and `/` returns `{"status": "ok", "service": "cyra-api"}`.

**Auth, `/api/auth/`**

| Method | Path | What it does |
| --- | --- | --- |
| POST | `register/` | Create an account from email + password, returns a token |
| POST | `login/` | Delete any old token, issue a new one |
| POST | `logout/` | Delete the current token |
| GET | `user/` | Current user's email |
| DELETE | `user/` | Delete the account |
| POST | `password-reset/` | Email a reset link (never reveals whether the account exists) |
| POST | `password-reset/confirm/` | Set a new password from uid + token |
| POST | `email-verify/` | Send a verification link (auth required) |
| POST | `email-verify/confirm/` | Confirm from uid + token |
| POST | `password-change/` | Change password with the old one |

**Resumes and profile, `/api/`**

| Method | Path | What it does |
| --- | --- | --- |
| GET, PUT | `user/profile/` | Read or update the profile |
| GET | `resumes/` | List the user's resumes with ATS and match scores |
| POST | `resumes/create/` | Create a resume from a name and content JSON |
| GET, PUT | `resumes/<id>/` | Read or update one resume |
| DELETE | `resumes/<id>/delete/` | Delete a resume |
| GET | `resumes/<id>/export/` | Return the resume content for export |

**AI, `/api/ai/`**

| Method | Path | What it does |
| --- | --- | --- |
| POST | `analyze/ats/` | `resume_file` (PDF, max 5 MB) or `resume_id`, plus `analysis_type` and `verbose` |
| POST | `analyze/job-match/` | `resume_file` or `resume_id` plus `job_description` |
| POST | `parse-resume/` | `raw_text` → structured resume JSON |
| POST | `generate-resume/` | Experience, education and skills → resume sections |
| POST | `enhance-content/` | `section_type` + `content` → rewritten section |
| POST | `course-recommendations/` | `field` → courses for that field |

Data model: `Resume` (name, content JSON, file, `ats_score`, `job_match_score`, analysis dates), `Profile` (one per user, education list, preferences and AI settings as JSON, email-verified flag), `JobMatchReport` (model and migration exist; the match results are not written to it yet, the score is saved back onto the resume).

## Running it locally

You need a `backend/.env`. Settings will not start without a database: either `DATABASE_URL`, or the three `DB_*` values below.

```
# database, one way or the other
DATABASE_URL=postgresql://postgres:root@127.0.0.1:5432/cyra

DB_NAME=cyra
DB_USER=postgres
DB_PASSWORD=root
DB_HOST=127.0.0.1
DB_PORT=5432

# AI. Without it the app boots and every other endpoint works; /api/ai/* returns a clear error.
GROQ_API_KEY=your_key
# GROQ_API_ENDPOINT and GROQ_MODEL_NAME have sensible defaults

# DEBUG defaults to off. On, you get the console email backend and readable tracebacks.
DEBUG=1
FRONTEND_URL=http://localhost:8080

# optional, only used when DEBUG is off and something actually sends mail
EMAIL_HOST_USER=
EMAIL_HOST_PASSWORD=
```

**With Docker**

```
docker compose up --build
docker compose exec backend python manage.py migrate
```

Frontend on http://localhost:8080, API on http://localhost:8000, Postgres in its own container. The compose file passes `DEBUG=1` and points the backend at the `db` service.

**Backend by hand**

```
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

**Frontend by hand**

```
cd frontend
npm install
npm run dev
```

Vite serves on port 8080. `src/lib/api-client.ts` falls back to `http://localhost:8000/api` when `VITE_API_URL` is unset, which is the port `runserver` uses, so the two line up out of the box.

One thing that does not line up: `FRONTEND_URL` defaults to port 5173, while Vite serves 8080. Password reset and email verification links are built from it, so set `FRONTEND_URL=http://localhost:8080` in your `.env` or those links point at a port nothing is listening on.

## Deployment

Three pieces: Vercel for the frontend, a Hugging Face Docker Space for the API, and an external Postgres (Neon here). `DEPLOY.md` is the step-by-step version of this section, including the Space secrets table and a smoke test.

**Backend.** `backend/Dockerfile` is written for a Hugging Face Space. It runs as UID 1000 because that is the user the Space uses, listens on port 7860, and starts with `migrate --noinput && collectstatic --noinput && gunicorn backend.wsgi:application --workers 2 --timeout 120`. NLTK data is downloaded at build time so the first request does not pay for it. The Space repo holds the contents of `backend/`, not the monorepo, and `backend/README.md` is the Space card (that is why it starts with YAML frontmatter: `sdk: docker`, `app_port: 7860`).

Settings read `DATABASE_URL` first and fall back to `DB_NAME`/`DB_USER`/`DB_PASSWORD`/`DB_HOST`/`DB_PORT`. WhiteNoise serves admin and Swagger static files from `STATIC_ROOT`. `DEBUG` is off unless the environment says otherwise, `SECRET_KEY` and `ALLOWED_HOSTS` come from the environment, and `CORS_ALLOWED_ORIGINS` / `CSRF_TRUSTED_ORIGINS` are comma-separated lists that default to localhost.

**Frontend.** The Vercel project uses `frontend` as its root directory, so Vercel detects Vite and runs `npm run build`. `frontend/vercel.json` rewrites every path to `index.html`, so client-side routes like `/dashboard/analysis` survive a refresh. `VITE_API_URL` points at `https://antwa-cyra.hf.space/api` and is baked in at build time, so changing it needs a redeploy.

Things worth knowing before you touch any of it:

- `SECRET_KEY` still has a hardcoded fallback in `settings.py`. It is only meant for local work; on the Space it must come from a secret, or every deployment shares one committed key.
- `ALLOWED_HOSTS` still defaults to `["*"]`.
- `CORS_ALLOWED_ORIGINS` defaults to localhost, so the Space needs it set to the Vercel origin or the browser will block every call. It replaces the old blanket allow-all; there is no allow-all switch any more.
- Uploaded resumes and profile images are written to the Space's disk, which is wiped on every restart. The database rows survive, the files do not. Durable files need an external bucket.
- Opening the Space page on huggingface.co shows a blank frame, because Django sends `X-Frame-Options: DENY`. Use the `.hf.space` URL directly. The Vercel frontend is unaffected.

## Layout

```
backend/
  ai/          LLM services, ATS scoring, job matching, prompts, course lists
  api/         resumes, profile, models and migrations
  auth/        registration, login, tokens, password reset, email verification
  backend/     settings, root urls, wsgi/asgi
  Dockerfile   Hugging Face Space image (gunicorn on 7860)
  README.md    the Space card, not a developer readme
frontend/
  src/pages/         landing, demo, features, auth screens, dashboard, resume builder, analysis, job matcher, profile
  src/components/ui/ shadcn/ui components
  src/lib/           api client, helpers, English/Arabic language context
  src/layouts/       dashboard shell
  vercel.json        SPA rewrite
docker-compose.yml   local frontend + backend + Postgres
DEPLOY.md            deployment walkthrough
```
