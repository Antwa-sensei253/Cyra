# CYRA — Full Project Documentation

> **Last updated:** April 2026  
> **Purpose:** Complete technical reference for the CYRA AI resume platform, covering architecture, backend, frontend, API endpoints, data models, and deployment.

---

## Table of Contents
1. [Project Overview](#1-project-overview)
2. [High-Level Architecture](#2-high-level-architecture)
3. [Repository Structure](#3-repository-structure)
4. [Backend Documentation](#4-backend-documentation)
   - [Tech Stack](#41-tech-stack)
   - [Django Apps](#42-django-apps)
   - [Database Models](#43-database-models)
   - [Authentication System](#44-authentication-system)
   - [API Reference](#45-api-reference)
   - [AI Services](#46-ai-services)
   - [Environment Variables](#47-environment-variables)
5. [Frontend Documentation](#5-frontend-documentation)
   - [Tech Stack](#51-tech-stack)
   - [Directory Structure](#52-directory-structure)
   - [Routing](#53-routing)
   - [Design System](#54-design-system)
   - [Pages](#55-pages)
   - [Components](#56-components)
   - [State & Data Fetching](#57-state--data-fetching)
   - [TypeScript Types](#58-typescript-types)
   - [Frontend API Client](#59-frontend-api-client)
   - [Internationalization](#510-internationalization)
6. [Deployment & Docker](#6-deployment--docker)
7. [Local Development Setup](#7-local-development-setup)
8. [Data Flow Diagrams](#8-data-flow-diagrams)

---

## 1. Project Overview

**CYRA** is an AI-powered career platform that helps job seekers build professional resumes, analyze their ATS compatibility, and match resumes against job descriptions.

### Core Features
| Feature | Description |
|---|---|
| **Resume Builder** | Multi-section editor with live A4 preview and PDF export |
| **ATS Analysis** | Heuristic + LLM-based scoring of resume compatibility (0–100%) |
| **Job Matching** | Semantic comparison of resume vs. job description with skill gap analysis |
| **AI Enhancement** | Groq-powered LLM suggestions to improve any resume section |
| **Resume Parsing** | Converts raw PDF/text into structured JSON via LLM |
| **Dashboard** | Central portfolio management for all user resumes |
| **Multilingual** | Full English + Arabic (RTL) support |

---

## 2. High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                      USER BROWSER                       │
│                                                         │
│   React (Vite + TypeScript) — port 8080 (Docker)       │
│   React Router v6 · Tanstack Query · Framer Motion     │
└────────────────────────┬────────────────────────────────┘
                         │ HTTP (Axios)
                         │ Authorization: Token <token>
┌────────────────────────▼────────────────────────────────┐
│                DJANGO REST FRAMEWORK                    │
│                  backend — port 8000                    │
│                                                         │
│  ┌──────────┐  ┌──────────┐  ┌────────────────────┐   │
│  │ auth app │  │  api app │  │      ai app        │   │
│  │          │  │          │  │                    │   │
│  │ Register │  │ Resumes  │  │ ATS Analysis       │   │
│  │ Login    │  │ Profile  │  │ Job Matching       │   │
│  │ Logout   │  │ Export   │  │ Content Enhance    │   │
│  │ PwReset  │  │          │  │ Resume Generator   │   │
│  │ EmailVer │  │          │  │ Resume Parser      │   │
│  └──────────┘  └──────────┘  └────────┬───────────┘   │
│                                        │               │
└────────────────────────────────────────┼───────────────┘
                                         │ HTTP (requests)
┌────────────────────────────────────────▼───────────────┐
│                    GROQ API (LLM)                       │
│         Model: llama-3.3-70b-versatile                 │
│         Endpoint: api.groq.com/openai/v1/              │
└─────────────────────────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────┐
│             PostgreSQL 15 — port 5432                   │
│  Tables: auth_user · authtoken_token ·                 │
│          api_resume · api_profile · api_jobmatchreport  │
└─────────────────────────────────────────────────────────┘
```

---

## 3. Repository Structure

```
Cyra_backend_client/
├── docker-compose.yml         # Orchestrates frontend + backend + db
├── frontend_doc.md            # Detailed frontend-only reference
├── PROJECT_DOCUMENTATION.md   # ← This file
│
├── frontend/                  # React (Vite) application
│   ├── Dockerfile
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.ts
│   ├── components.json        # Shadcn/ui config
│   └── src/
│       ├── App.tsx            # Root component + routing
│       ├── index.css          # Global styles + design tokens
│       ├── pages/             # 15 page components
│       ├── components/        # Navbar, AuthRoute, PageTransition, ui/
│       ├── layouts/           # DashboardLayout
│       ├── lib/               # api-client.ts, language-context.tsx, utils.ts
│       ├── hooks/             # use-mobile.tsx, use-toast.ts
│       └── types/             # resume.ts TypeScript interfaces
│
└── backend/                   # Django REST Framework application
    ├── Dockerfile
    ├── manage.py
    ├── requirements.txt
    ├── .env                   # Environment variables (never commit)
    │
    ├── backend/               # Django project config
    │   ├── settings.py
    │   ├── urls.py            # Root URL router
    │   ├── wsgi.py
    │   └── asgi.py
    │
    ├── auth/                  # Authentication app
    │   ├── views.py           # 9 auth views
    │   ├── serializers.py     # 6 serializers
    │   ├── urls.py
    │   └── authentication.py  # ExpiringTokenAuthentication
    │
    ├── api/                   # Core data app
    │   ├── models.py          # Resume, Profile, JobMatchReport
    │   ├── views.py           # 6 CRUD views
    │   ├── serializers.py
    │   └── urls.py
    │
    └── ai/                    # AI feature app
        ├── views.py           # 6 AI-powered views
        ├── urls.py
        └── services/
            ├── llm_service.py          # Groq API wrapper
            ├── ats_service.py          # ATS scoring engine
            ├── job_matcher.py          # Job match analysis
            ├── resume_generator.py     # LLM resume generation & enhancement
            └── Courses.py             # Curated course lists per field
```

---

## 4. Backend Documentation

### 4.1 Tech Stack

| Package | Version | Purpose |
|---|---|---|
| `Django` | 4.2.7 | Web framework |
| `djangorestframework` | 3.14.0 | REST API layer |
| `django-cors-headers` | latest | CORS middleware |
| `drf-yasg` | 1.21.7 | Swagger/ReDoc API docs |
| `psycopg2-binary` | latest | PostgreSQL adapter |
| `python-dotenv` | 1.0.0 | `.env` file loading |
| `requests` | 2.31.0 | HTTP client (Groq calls) |
| `pdfminer.six` | latest | PDF text extraction |
| `nltk` | 3.8.1 | Natural language processing |
| `Pillow` | latest | Image processing (profile images) |

**Database:** PostgreSQL 15  
**LLM Provider:** Groq Cloud (model: `llama-3.3-70b-versatile`)  
**API Docs:** Swagger at `/swagger/`, ReDoc at `/redoc/`

---

### 4.2 Django Apps

#### `backend/` — Project Config
- `settings.py` — All configuration; loads `.env` via `python-dotenv`
- `urls.py` — Root router:
  - `/api/` → `api.urls`
  - `/api/ai/` → `ai.urls`
  - `/api/auth/` → `auth.urls`
  - `/swagger/` and `/redoc/` → API documentation UI

#### `auth/` — Authentication App
Handles user lifecycle: registration, login, logout, password management, email verification.

#### `api/` — Core Data App
Handles resume CRUD, user profile management, and export.

#### `ai/` — AI Feature App
All Groq LLM-powered endpoints: ATS analysis, job matching, content enhancement, resume generation, text parsing, and course recommendations.

---

### 4.3 Database Models

#### `Resume` (api app)
```python
class Resume(models.Model):
    user              = ForeignKey(User, CASCADE)
    name              = CharField(max_length=255, default="My Resume")
    file              = FileField(upload_to='resumes/', null, blank)
    content           = TextField(null, blank)     # JSON stringified ResumeData
    created_at        = DateTimeField(auto_now_add)
    ats_analysis_date = DateTimeField(null, blank)
    ats_score         = IntegerField(null, blank)
    job_match_date    = DateTimeField(null, blank)
    job_match_score   = IntegerField(null, blank)
```
> **Important:** `content` stores the full resume as a **JSON string** (not a JSONField). Parse with `json.loads(resume.content)` to get the structured data.

#### `Profile` (api app)
Auto-created via `post_save` signal on `User` creation.
```python
class Profile(models.Model):
    user              = OneToOneField(User, CASCADE, related_name='profile')
    name              = CharField(max_length=255, blank)
    image             = ImageField(upload_to='profile_images/', null, blank)
    educations        = JSONField(default=list, blank)
    phone             = CharField(max_length=50, blank)
    location          = CharField(max_length=255, blank)
    linkedin          = URLField(blank)
    website           = URLField(blank)
    preferences       = JSONField(default=dict, blank)  # Job preferences
    ai_settings       = JSONField(default=dict, blank)  # AI toggle settings
    is_email_verified = BooleanField(default=False)
```

#### `JobMatchReport` (api app)
```python
class JobMatchReport(models.Model):
    user             = ForeignKey(User, CASCADE, related_name='job_matches')
    resume           = ForeignKey(Resume, CASCADE, related_name='job_matches')
    job_description  = TextField()
    match_score      = IntegerField()
    analysis_data    = JSONField()      # Full breakdown of match analysis
    created_at       = DateTimeField(auto_now_add)
```

---

### 4.4 Authentication System

#### Token Format
Uses **Django REST Framework TokenAuthentication** (not JWT). Token format:
```
Authorization: Token <40-character-hex-key>
```

#### `ExpiringTokenAuthentication` (auth/authentication.py)
Custom subclass of DRF's `TokenAuthentication`:
- Token lifetime: **1 hour** (configured via `TOKEN_EXPIRED_AFTER_SECONDS = 3600`)
- On expiry: token is **deleted from DB** and `AuthenticationFailed` is raised
- Client must re-login to get a fresh token

#### Login Flow
1. Client sends `POST /api/auth/login/` with `{ email, password }`
2. Any existing token for that user is **deleted** first
3. A new token is created and returned: `{ token: "..." }`
4. Client stores token in `localStorage`

#### User Identity
- Django's default `User` model is used
- The **email is used as the username** (`username = email` on creation)
- Authentication calls `authenticate(request, username=email, password=password)`

#### Rate Limiting
```python
'DEFAULT_THROTTLE_RATES': {
    'anon': '5/minute',       # Anonymous (register, forgot-password, etc.)
    'user': '100/day',        # Authenticated users (general)
    'ai_requests': '10/day',  # AI endpoints (ATS, job match, etc.)
}
```

---

### 4.5 API Reference

#### Authentication Endpoints (`/api/auth/`)

| Method | Endpoint | Auth | Body | Response |
|---|---|---|---|---|
| `POST` | `/api/auth/register/` | None | `{ email, password }` | `{ message, token }` 201 |
| `POST` | `/api/auth/login/` | None | `{ email, password }` | `{ message, token }` 200 |
| `POST` | `/api/auth/logout/` | Token | — | `{ message }` 200 |
| `GET` | `/api/auth/user/` | Token | — | `{ email }` 200 |
| `DELETE` | `/api/auth/user/` | Token | — | `{ message }` 200 |
| `POST` | `/api/auth/password-reset/` | None | `{ email }` | `{ message }` 200 |
| `POST` | `/api/auth/password-reset/confirm/` | None | `{ uid, token, new_password }` | `{ message }` 200 |
| `POST` | `/api/auth/email-verify/` | Token | — | `{ message }` 200 |
| `POST` | `/api/auth/email-verify/confirm/` | None | `{ uid, token }` | `{ message }` 200 |
| `POST` | `/api/auth/password-change/` | Token | `{ old_password, new_password }` | `{ message }` 200 |

> **Note:** `password-reset/` and `email-verify/` send emails containing links with uid (base64) and Django token. The frontend extracts these from URL params and POSTs them to the `confirm` endpoints.

---

#### Resume Endpoints (`/api/`)

| Method | Endpoint | Auth | Body | Response |
|---|---|---|---|---|
| `POST` | `/api/resumes/create/` | Token | `{ name?, content }` | `{ message, resume_id }` 200 |
| `GET` | `/api/resumes/` | Token | — | `{ resumes: [...] }` 200 |
| `GET` | `/api/resumes/{id}/` | Token | — | `{ id, name, content, created_at, ... }` 200 |
| `PUT` | `/api/resumes/{id}/` | Token | `{ name?, content?, ... }` | `{ message }` 200 |
| `DELETE` | `/api/resumes/{id}/delete/` | Token | — | `{ message }` 200 |
| `GET` | `/api/resumes/{id}/export/` | Token | — | `{ id, name, content }` 200 |

**Resume List Response Shape:**
```json
{
  "resumes": [
    {
      "id": 1,
      "name": "Software Engineer Resume",
      "content": "{\"personal\":{...}, ...}",
      "created_at": "2026-04-01T10:00:00Z",
      "ats_analysis_date": "2026-04-02T12:00:00Z",
      "ats_score": 78,
      "job_match_date": null,
      "job_match_score": null
    }
  ]
}
```

> **Note:** The frontend handles both array responses and `{ resumes }` / `{ results }` dictionary shapes for compatibility.

---

#### Profile Endpoints (`/api/`)

| Method | Endpoint | Auth | Body | Response |
|---|---|---|---|---|
| `GET` | `/api/user/profile/` | Token | — | Full profile object |
| `PATCH` | `/api/user/profile/` | Token | Partial profile fields | Updated profile |

---

#### AI Endpoints (`/api/ai/`)
All AI endpoints: **Rate limited to 10 requests/day per user** (`ai_requests` throttle scope).

| Method | Endpoint | Auth | Content-Type | Description |
|---|---|---|---|---|
| `POST` | `/api/ai/analyze/ats/` | Token | `multipart/form-data` | ATS analysis |
| `POST` | `/api/ai/analyze/job-match/` | Token | `multipart/form-data` | Job match analysis |
| `POST` | `/api/ai/enhance-content/` | Token | `application/json` | Enhance resume section |
| `POST` | `/api/ai/generate-resume/` | Token | `application/json` | Generate resume content |
| `POST` | `/api/ai/parse-resume/` | Token | `application/json` | Parse raw text → JSON |
| `POST` | `/api/ai/course-recommendations/` | Token | `application/json` | Get course links |

---

**`POST /api/ai/analyze/ats/`**

Input: `multipart/form-data`
- `resume_file` (file, PDF, max 5MB) **OR** `resume_id` (integer)
- `analysis_type` (query param): `normal` (heuristic) | `enhanced` (LLM-based, default)
- `verbose` (query param): `true` (default) | `false`

Response:
```json
{
  "name": "John Doe",
  "experience_level": "Intermediate",
  "skills": ["Python", "React", "SQL"],
  "predicted_field": "Web Development",
  "recommended_skills": ["Docker", "AWS"],
  "ats_score": 78,
  "rating_level": "Good",
  "general_feedback": "Your resume is well-structured...",
  "section_scores": {
    "structure": 85,
    "keywords": 72,
    "formatting": 80,
    "content": 75
  },
  "issues_found": {
    "structure": [{"severity": "warning", "message": "..."}],
    "keywords": [...],
    "formatting": [...],
    "content": [...]
  },
  "improvement_suggestions": [
    {"priority": "high", "message": "Add more quantified achievements", "section": "work_experience"}
  ],
  "resources": {
    "resume_videos": ["https://..."],
    "interview_videos": ["https://..."],
    "courses": ["https://..."]
  }
}
```
> If `resume_id` is provided and valid, the `ats_score` is automatically saved back to the `Resume` record.

---

**`POST /api/ai/analyze/job-match/`**

Input: `multipart/form-data`
- `resume_file` (PDF) **OR** `resume_id`
- `job_description` (text, required)

Response includes match %, skill gaps, matching/missing keywords, and recommended actions.

---

**`POST /api/ai/enhance-content/`**

Input:
```json
{
  "section_type": "professional_summary",
  "content": "Original content to enhance",
  "resume_id": 1
}
```
Response:
```json
{
  "original": "...",
  "enhanced": "AI-improved version..."
}
```
> If `resume_id` is provided, the enhanced content is saved back to the resume's `content` field automatically.

---

**`POST /api/ai/parse-resume/`**

Input:
```json
{ "raw_text": "Full extracted PDF text..." }
```
Response: Structured `ResumeData` JSON matching the frontend TypeScript interface.

---

**`POST /api/ai/course-recommendations/`**

Input:
```json
{
  "field": "Data Science",
  "limit": 5
}
```
Valid field values: `Data Science`, `Web Development`, `Android Development`, `IOS Development`, `UI-UX Development`

---

### 4.6 AI Services

All services live in `backend/ai/services/`.

#### `LLMService` (`llm_service.py`)
- Wraps Groq API (`https://api.groq.com/openai/v1/chat/completions`)
- Model: `llama-3.3-70b-versatile` (configurable via env)
- Method: `call_llm_api(prompt, system_prompt, temperature=0.7)`
- Handles request construction, response parsing, and error handling

#### `ATSService` (`ats_service.py`)
- `pdf_reader(file_path)` — Extracts text from PDF using `pdfminer.six`
- `analyze_resume_text(text, analysis_type, extract_skills, verbose)`
  - `normal`: NLTK-based heuristic scoring
  - `enhanced`: Sends to LLM for deeper analysis
- Scores across: structure, keywords, formatting, content
- Extracts skills, predicts job field, generates improvement suggestions
- Returns resources (resume/interview video links, courses)

#### `JobMatcherService` (`job_matcher.py`)
- `analyze_job_match(resume_text, job_description)`
- Sends both texts to LLM for semantic comparison
- Returns: match %, matching keywords, missing keywords, skill gaps, recommendations

#### `ResumeGeneratorService` (`resume_generator.py`)
- `generate_resume_content(profile_data)` — Generates full resume from profile
- `enhance_resume_section(section_type, content)` — Improves a specific section via LLM

#### `Courses` (`Courses.py`)
- Static curated lists of `(title, url)` tuples per field
- Fields: `ds_course`, `web_course`, `android_course`, `ios_course`, `uiux_course`

---

### 4.7 Environment Variables

Create `backend/.env`:

```ini
# PostgreSQL
DB_NAME=postgres
DB_USER=postgres
DB_PASSWORD=your_password
DB_HOST=localhost         # Use 'db' when using Docker
DB_PORT=5432

# Groq AI
GROQ_API_KEY=gsk_...
GROQ_API_ENDPOINT=https://api.groq.com/openai/v1/chat/completions
GROQ_MODEL_NAME=llama-3.3-70b-versatile

# Email (optional, console backend used in DEBUG=True)
EMAIL_HOST_USER=your@email.com
EMAIL_HOST_PASSWORD=your_app_password

# Frontend URL (used to generate email links)
FRONTEND_URL=http://localhost:5173
```

---

## 5. Frontend Documentation

### 5.1 Tech Stack

| Package | Version | Purpose |
|---|---|---|
| `react` | ^18.3.1 | UI framework |
| `react-router-dom` | ^6.30.1 | Client-side routing |
| `typescript` | ^5.8.3 | Type safety |
| `vite` | ^5.4.19 | Build tool |
| `tailwindcss` | ^3.4.17 | Utility CSS |
| `@radix-ui/*` | various | Headless UI primitives (via shadcn/ui) |
| `framer-motion` | ^12.35.0 | Page transitions and animations |
| `@tanstack/react-query` | ^5.83.0 | Server state management |
| `axios` | ^1.13.5 | HTTP client |
| `sonner` | ^1.7.4 | Toast notifications |
| `html2pdf.js` | ^0.14.0 | Client-side PDF export |
| `lucide-react` | ^0.462.0 | Icons |
| `zod` + `react-hook-form` | latest | Form validation |

**Fonts:**
- **Plus Jakarta Sans** (weights 300–800) — Primary Latin font
- **Noto Kufi Arabic** (Google Fonts) — Arabic RTL font

---

### 5.2 Directory Structure

```
frontend/src/
├── App.tsx                    # Root: providers + routing
├── index.css                  # Global CSS: Tailwind + design tokens
│
├── pages/                     # 15 route-level components
│   ├── Landing.tsx            # /
│   ├── Features.tsx           # /features
│   ├── Demo.tsx               # /demo
│   ├── Dashboard.tsx          # /dashboard
│   ├── ResumeBuilder.tsx      # /dashboard/resume-builder/:id
│   ├── Analysis.tsx           # /dashboard/analysis
│   ├── JobMatcher.tsx         # /dashboard/job-matcher
│   ├── Profile.tsx            # /dashboard/profile
│   ├── Login.tsx              # /login
│   ├── Register.tsx           # /register
│   ├── ForgotPassword.tsx     # /forgot-password
│   ├── ResetPassword.tsx      # /reset-password/:uid/:token
│   ├── VerifyEmail.tsx        # /verify-email/:uid/:token
│   ├── NotFound.tsx           # *
│   └── Index.tsx              # redirect stub
│
├── layouts/
│   └── DashboardLayout.tsx    # Navbar + <Outlet /> shell
│
├── components/
│   ├── Navbar.tsx             # Two-variant navbar
│   ├── AuthRoute.tsx          # Protected route guard
│   ├── LanguageToggle.tsx     # EN/AR toggle
│   ├── NavLink.tsx            # Styled link helper
│   ├── PageTransition.tsx     # Framer Motion page wrapper
│   └── ui/                   # Shadcn/ui components
│
├── lib/
│   ├── api-client.ts          # Axios instance + all API wrappers
│   ├── language-context.tsx   # i18n context + useLanguage hook
│   └── utils.ts              # cn() utility
│
├── hooks/
│   ├── use-mobile.tsx         # useIsMobile()
│   └── use-toast.ts          # Toast hook
│
└── types/
    └── resume.ts              # TypeScript interfaces
```

---

### 5.3 Routing

All routes are wrapped in `<PageTransition>` (Framer Motion) inside `<AnimatePresence mode="wait">`.

| Path | Component | Auth | Notes |
|---|---|---|---|
| `/` | `Landing` | No | Public landing page |
| `/features` | `Features` | No | |
| `/demo` | `Demo` | No | |
| `/demo/resume-builder` | `ResumeBuilder` | No | `isDemo={true}` |
| `/demo/analysis` | `Analysis` | No | `isDemo={true}` |
| `/demo/job-matcher` | `JobMatcher` | No | `isDemo={true}` |
| `/login` | `Login` | No | |
| `/register` | `Register` | No | |
| `/forgot-password` | `ForgotPassword` | No | |
| `/reset-password/:uid/:token` | `ResetPassword` | No | |
| `/verify-email/:uid/:token` | `VerifyEmail` | No | |
| `/dashboard` | `DashboardLayout` → `Dashboard` | **Yes** | Nested |
| `/dashboard/resume-builder` | → `ResumeBuilder` | **Yes** | Create new |
| `/dashboard/resume-builder/:id` | → `ResumeBuilder` | **Yes** | Edit by ID |
| `/dashboard/analysis` | → `Analysis` | **Yes** | |
| `/dashboard/job-matcher` | → `JobMatcher` | **Yes** | |
| `/dashboard/profile` | → `Profile` | **Yes** | |
| `*` | `NotFound` | No | 404 |

**Protected Route Guard (`AuthRoute`):** Reads `localStorage.getItem('token')`. If absent, redirects to `/login` with `state.from` = original location.

---

### 5.4 Design System

**Theme:** Light mode only. Pearl/white base with vibrant cyan-teal accents and glassmorphism.

#### Color Tokens (`index.css`)
```css
--background:       220 14% 96%    /* Pearl white */
--foreground:       220 30% 12%    /* Near-black */
--card:             0 0% 100%      /* Pure white */
--primary:          188 86% 40%    /* Cyan-teal */
--primary-foreground: 0 0% 100%
--muted-foreground: 220 10% 46%
--border:           220 15% 90%
--success:          152 65% 35%    /* Green */
--warning:          35 95% 55%     /* Amber */
--destructive:      0 84% 60%      /* Red */
--radius:           1rem
```

#### Custom CSS Utilities
| Class | Effect |
|---|---|
| `.gradient-text` | Cyan→teal gradient text via `background-clip: text` |
| `.gradient-bg` | Cyan→teal gradient background |
| `.glass-card` | `bg-white/60 backdrop-blur-3xl border border-white/60 shadow-xl` |
| `.glass-panel` | `bg-white/70 backdrop-blur-3xl` (Navbar) |
| `.shadow-glow` | Cyan glow: `0 0 40px -5px hsl(var(--primary)/0.3)` |
| `.shadow-card-hover` | Elevated cyan-tinted hover shadow |

#### Print Styles
PDF export uses print CSS — everything is hidden except `#resume-preview-container` which is rendered full-width at 8.5in. This ID is also targeted by `html2pdf.js`.

---

### 5.5 Pages

#### Landing (`/`)
Sections in order: Navbar (landing variant) → Hero (2-col grid, stagger animations) → Features (4-col glassmorphism cards) → Why Choose CYRA (6 benefit points, 2-col grid) → CTA Banner (gradient-bg rounded-3xl) → Footer (4-col)

#### Dashboard (`/dashboard`)
Fetches `GET /api/resumes/` via React Query (`queryKey: ['resumes']`). States: loading (skeleton cards), error, empty, loaded (animated stagger grid). Resume cards support inline rename (click pencil edit icon), delete, and linking to the builder.

#### Resume Builder (`/dashboard/resume-builder/:id?`)
Two-panel: collapsible editor (left) + live A4 preview (right). Sections: Personal Info, Summary, Work Experience (repeatable), Education (repeatable), Skills (badge input), Certifications (repeatable), Projects (repeatable). Each section has an AI enhance button. PDF export via `html2pdf.js` targeting `#resume-preview-container`.

#### ATS Analysis (`/dashboard/analysis`)
Two-state UI. Before: PDF upload (drag-drop) or paste text + "How It Works" steps. After: circular score indicator, 4-dimension breakdown, strengths, issues, improvement suggestions with priority badges and copy buttons.

#### Job Matcher (`/dashboard/job-matcher`)
Two-state UI. Before: resume upload + job description textarea. After: overall match %, 3-metric summary, detailed breakdown (Skills/Experience/Keyword), matching/missing keyword badges, skill gap table, recommended actions.

#### Profile (`/dashboard/profile`)
3-column layout (desktop). Left (2/3): Personal Info form, Job Preferences (salary, remote toggle, industries), AI Settings (3 switches). Right (1/3): Saved Resumes list, Account Actions (export, change password modal, delete account with confirm dialog). Footer: "Save Changes" → `PATCH /api/user/profile/`.

#### Auth Pages
All centered with `max-w-md` Card. Login: email + password + forgot link. Register: email + password + confirm. Forgot Password: email submission. Reset Password: new password form using `uid`/`token` URL params. Verify Email: auto-calls verify endpoint on page load.

---

### 5.6 Components

#### `Navbar` — Two Variants
- `variant="landing"`: Height h-16, links to Features/Demo, Language toggle, Sign In button
- `variant="dashboard"`: Height h-14, active-highlighted nav links (Dashboard/Builder/Analysis/Matcher), Language toggle, user dropdown (Settings → `/dashboard/profile`, Logout → clears token)
- Both variants: `sticky top-0 z-50 glass-panel`, hamburger menu on mobile

#### `AuthRoute`
Reads `localStorage('token')`. No token → `<Navigate to="/login" state={{ from: location }} replace />`.

#### `PageTransition`
Framer Motion wrapper used on every route for fade/slide-in transitions with `AnimatePresence mode="wait"`.

#### `LanguageToggle`
Toggles `language` between `'en'` and `'ar'`, persists to `localStorage`, updates `document.dir`.

#### Shadcn/UI Components (key ones)
`Button`, `Card`/`CardHeader`/`CardContent`/`CardFooter`, `Input`, `Textarea`, `Badge`, `Progress`, `Collapsible`, `Tabs`, `Switch`, `Select`, `Skeleton`, `DropdownMenu`, `Avatar`, `Toaster`, `Sonner`

---

### 5.7 State & Data Fetching

**React Query** (`QueryClientProvider` wraps entire app):
```ts
// Dashboard: list resumes
useQuery({ queryKey: ['resumes'], queryFn: resumeApi.getAll })

// Dashboard: delete resume
useMutation({
  mutationFn: resumeApi.delete,
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['resumes'] })
})

// Dashboard: rename resume
useMutation({
  mutationFn: ({ id, name }) => resumeApi.update(id, { name }),
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['resumes'] })
})

// ResumeBuilder: load existing
useQuery({ queryKey: ['resume', id], queryFn: () => resumeApi.getById(id), enabled: !!id })
```

**Local State:** Form data, UI toggles, two-state before/after views in Analysis and JobMatcher, zoom level in builder, rename input in Dashboard.

**Language Context (`useLanguage`):** `{ t(key), language, setLanguage, direction }` — available globally via `LanguageProvider` in `App.tsx`.

---

### 5.8 TypeScript Types

File: `src/types/resume.ts`

```typescript
interface PersonalInfo {
  name: string; email: string; phone: string;
  location: string; linkedin: string; website: string;
}

interface Experience {
  title: string; company: string;
  startDate: string; endDate: string;
  current: boolean;  // hides endDate in form
  description: string;
}

interface Education {
  school: string; degree: string;
  field?: string; gradDate: string; gpa: string;
}

interface ResumeData {
  personal: PersonalInfo; summary: string;
  experiences: Experience[]; educations: Education[];
  skills: string[];
}

interface Resume {
  id: number | string;
  name: string;
  content: string;           // JSON.stringify(ResumeData) — always parse!
  created_at: string;
  updated_at?: string;
  ats_analysis_date?: string; ats_score?: number;
  job_match_date?: string; job_match_score?: number;
}
```

---

### 5.9 Frontend API Client

File: `src/lib/api-client.ts`

**Base URL:** `import.meta.env.VITE_API_URL || 'http://localhost:8000/api'`

**Auth:** Request interceptor auto-injects `Authorization: Token <token>` from `localStorage`.

**Error handling:** Response interceptor catches 401 → removes token from localStorage.

```
API Modules:
├── authApi    → register, login, logout, deleteAccount, changePassword,
│               requestPasswordReset, resetPasswordConfirm, verifyEmail
├── resumeApi  → getAll, getById, create, update, delete, exportPdf
├── analysisApi → analyzeAts, analyzeJobMatch
├── aiApi      → generateResume, enhanceContent, parseResume, getCourseRecommendations
└── profileApi → get, update
```

---

### 5.10 Internationalization

File: `src/lib/language-context.tsx`

- **Languages:** English (`en`) and Arabic (`ar`)
- **Usage:** `const { t } = useLanguage(); t('nav.dashboard')` → "Dashboard" | "لوحة التحكم"
- **RTL:** When `language === 'ar'`, `document.dir = 'rtl'`; body uses Noto Kufi Arabic font
- **Persistence:** Language saved to `localStorage`

---

## 6. Deployment & Docker

### `docker-compose.yml` Services

| Service | Port | Image |
|---|---|---|
| `frontend` | `8080:8080` | Built from `./frontend/Dockerfile` |
| `backend` | `8000:8000` | Built from `./backend/Dockerfile` |
| `db` | `5432` (internal) | `postgres:15` |

### Environment in Docker
- Frontend: `VITE_API_URL=http://localhost:8000/api`
- Backend: gets `DEBUG`, `DB_*` from compose + loads `./backend/.env` for secrets

### Running with Docker
```bash
docker-compose up --build
```
- Frontend: `http://localhost:8080`
- Backend: `http://localhost:8000`
- Swagger docs: `http://localhost:8000/swagger/`

### Data Persistence
PostgreSQL data is persisted via Docker volume `postgres_data`.

---

## 7. Local Development Setup

### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate   # Windows
# source venv/bin/activate  # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Configure environment
# Create .env file with all values from section 4.7

# Run migrations
python manage.py migrate

# Create superuser (optional)
python manage.py createsuperuser

# Run dev server
python manage.py runserver
# → http://localhost:8000
# → http://localhost:8000/swagger/
```

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
# Create .env.local:
echo "VITE_API_URL=http://localhost:8000/api" > .env.local

# Run dev server
npm run dev
# → http://localhost:5173

# Run tests
npm run test
```

---

## 8. Data Flow Diagrams

### User Registration & Login
```
Register:
  Client → POST /api/auth/register/ { email, password }
         ← 201 { token }
         → localStorage.setItem('token', token)
         → navigate('/dashboard')

Login:
  Client → POST /api/auth/login/ { email, password }
         ← 200 { token }    (old token deleted server-side)
         → localStorage.setItem('token', token)
         → navigate(from || '/dashboard')
```

### Resume Creation
```
Client opens Resume Builder (/dashboard/resume-builder)
  → User fills form fields
  → Live preview updates in real-time
  → Click "Save Draft"
  → POST /api/resumes/create/ { name, content: JSON.stringify(resumeData) }
  ← { message, resume_id }
  → navigate('/dashboard/resume-builder/' + resume_id)

Next saves: PUT /api/resumes/{id}/ { name, content }
```

### ATS Analysis
```
Client → POST /api/ai/analyze/ats/ (multipart)
         resume_file=<PDF>  OR  resume_id=<int>
         analysis_type=enhanced

Backend:
  1. Extract text (pdfminer or resume.content JSON flatten)
  2. Run ATSService.analyze_resume_text()
  3. If analysis_type=enhanced: call LLMService → Groq API
  4. If resume_id provided: save ats_score to Resume model
  5. Return full analysis object

Client ← 200 { ats_score, section_scores, issues_found, improvement_suggestions, resources }
```

### Job Matching
```
Client → POST /api/ai/analyze/job-match/ (multipart)
         resume_file=<PDF>  OR  resume_id=<int>
         job_description=<text>

Backend:
  1. Extract resume text
  2. JobMatcherService.analyze_job_match(resume_text, job_description)
  3. Call LLMService → Groq API for semantic comparison
  4. Return match analysis

Client ← 200 { match_score, matching_keywords, missing_keywords, skill_gaps, recommendations }
```

### Token Expiry
```
Client → Any authenticated request with expired token (> 1 hour old)
Backend ← ExpiringTokenAuthentication detects old token, deletes it
        ← 401 Unauthorized
Client:
  Axios interceptor removes token from localStorage
  User must log in again
```

---

*This document covers the complete CYRA codebase. For frontend-specific details (page sections, CSS utilities, animation variants), see `frontend_doc.md`. For live API exploration, visit `http://localhost:8000/swagger/` when the backend is running.*
