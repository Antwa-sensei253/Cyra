# CYRA Frontend — Developer Reference Documentation

> **Purpose:** This document is the authoritative reference for the current frontend implementation. It is intended for Google Studio (and any AI or human developer) to understand the existing codebase before applying the new Stitch-based redesign. All information here is sourced directly from the live source files.

---

## Table of Contents
1. [Project Overview](#1-project-overview)
2. [Tech Stack & Dependencies](#2-tech-stack--dependencies)
3. [Directory Structure](#3-directory-structure)
4. [Routing & Navigation Architecture](#4-routing--navigation-architecture)
5. [Design System & Styling](#5-design-system--styling)
6. [Pages — Detailed Specification](#6-pages--detailed-specification)
7. [Layouts](#7-layouts)
8. [Components](#8-components)
9. [State Management & Data Fetching](#9-state-management--data-fetching)
10. [TypeScript Types](#10-typescript-types)
11. [API Integration](#11-api-integration)
12. [Internationalization (i18n)](#12-internationalization-i18n)
13. [Authentication Flow](#13-authentication-flow)
14. [Environment & Setup](#14-environment--setup)

---

## 1. Project Overview

CYRA is an AI-powered resume platform that lets job seekers:
- Build professional resumes with a live preview editor
- Analyze resume compatibility with ATS (Applicant Tracking Systems)
- Match resumes against job descriptions
- Manage their resume portfolio from a central dashboard

**Design Theme:** Light mode only. White/pearl base with vibrant cyan/teal accents and glassmorphism cards. Fully responsive (mobile-first). RTL support for Arabic.

---

## 2. Tech Stack & Dependencies

### Core
| Package | Version | Purpose |
|---|---|---|
| `react` | ^18.3.1 | UI framework |
| `react-dom` | ^18.3.1 | DOM rendering |
| `react-router-dom` | ^6.30.1 | Client-side routing |
| `typescript` | ^5.8.3 | Type safety |
| `vite` | ^5.4.19 | Build tool |

### UI & Styling
| Package | Version | Purpose |
|---|---|---|
| `tailwindcss` | ^3.4.17 | Utility CSS |
| `@radix-ui/*` | various | Headless UI primitives (used via shadcn/ui) |
| `class-variance-authority` | ^0.7.1 | Component variant system |
| `clsx` + `tailwind-merge` | latest | Conditional class merging |
| `lucide-react` | ^0.462.0 | Icon library |
| `framer-motion` | ^12.35.0 | Page transitions & micro-animations |
| `next-themes` | ^0.3.0 | Theme provider (installed, light-only currently) |
| `sonner` | ^1.7.4 | Toast notifications |

### Fonts
| Font | Usage |
|---|---|
| **Plus Jakarta Sans** (`@fontsource/plus-jakarta-sans`) | Primary Latin font (weights 300–800) |
| **Noto Kufi Arabic** (Google Fonts) | Arabic language font (applied to `[dir="rtl"] body`) |

### Data & Forms
| Package | Version | Purpose |
|---|---|---|
| `axios` | ^1.13.5 | HTTP client |
| `@tanstack/react-query` | ^5.83.0 | Server state management & caching |
| `react-hook-form` | ^7.61.1 | Form state management |
| `@hookform/resolvers` | ^3.10.0 | Zod integration for form validation |
| `zod` | ^3.25.76 | Schema validation |

### PDF & Export
| Package | Version | Purpose |
|---|---|---|
| `html2pdf.js` | ^0.14.0 | Client-side PDF export of resume preview |

### Charts & Data Visualization
| Package | Purpose |
|---|---|
| `recharts` | Charts (available, used in analysis/matching results) |

### Testing
| Package | Purpose |
|---|---|
| `vitest` | Unit test runner |
| `@testing-library/react` | Component testing |
| `jsdom` | DOM environment for tests |

---

## 3. Directory Structure

```
frontend/
├── index.html                        # HTML entry point
├── package.json
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.app.json
├── components.json                   # Shadcn/ui configuration
└── src/
    ├── main.tsx                      # React entry — renders <App />
    ├── App.tsx                       # Root component: providers + routing
    ├── App.css                       # Global app styles (minor)
    ├── index.css                     # Global CSS: Tailwind + design tokens + utility classes
    ├── vite-env.d.ts
    │
    ├── pages/                        # Page-level route components
    │   ├── Landing.tsx               # Public landing page (/)
    │   ├── Features.tsx              # Features showcase (/features)
    │   ├── Demo.tsx                  # Demo hub (/demo)
    │   ├── Dashboard.tsx             # Resume dashboard (/dashboard)
    │   ├── ResumeBuilder.tsx         # Resume editor (/dashboard/resume-builder, /dashboard/resume-builder/:id)
    │   ├── Analysis.tsx              # ATS analysis (/dashboard/analysis)
    │   ├── JobMatcher.tsx            # Job matching (/dashboard/job-matcher)
    │   ├── Profile.tsx               # User profile (/dashboard/profile)
    │   ├── Login.tsx                 # Login (/login)
    │   ├── Register.tsx              # Register (/register)
    │   ├── ForgotPassword.tsx        # Forgot password (/forgot-password)
    │   ├── ResetPassword.tsx         # Reset password (/reset-password/:uid/:token)
    │   ├── VerifyEmail.tsx           # Email verification (/verify-email/:uid/:token)
    │   ├── NotFound.tsx              # 404 page (*)
    │   └── Index.tsx                 # Redirect stub
    │
    ├── layouts/
    │   └── DashboardLayout.tsx       # Authenticated layout shell (Navbar + <Outlet />)
    │
    ├── components/
    │   ├── Navbar.tsx                # Dual-variant navbar (landing / dashboard)
    │   ├── AuthRoute.tsx             # Protected route guard
    │   ├── LanguageToggle.tsx        # EN/AR language toggle button
    │   ├── NavLink.tsx               # Styled navigation link helper
    │   ├── PageTransition.tsx        # Framer Motion wrapper for page transitions
    │   └── ui/                       # Shadcn/ui components (auto-generated)
    │       ├── button.tsx
    │       ├── card.tsx
    │       ├── input.tsx
    │       ├── textarea.tsx
    │       ├── badge.tsx
    │       ├── progress.tsx
    │       ├── collapsible.tsx
    │       ├── tabs.tsx
    │       ├── avatar.tsx
    │       ├── dropdown-menu.tsx
    │       ├── select.tsx
    │       ├── switch.tsx
    │       ├── skeleton.tsx
    │       ├── label.tsx
    │       ├── toaster.tsx
    │       ├── sonner.tsx
    │       ├── tooltip.tsx
    │       └── ... (other radix primitives)
    │
    ├── lib/
    │   ├── api-client.ts             # Axios instance + all API endpoint wrappers
    │   ├── language-context.tsx      # i18n context, translations (EN + AR), useLanguage hook
    │   └── utils.ts                  # cn() utility (clsx + tailwind-merge)
    │
    ├── hooks/
    │   ├── use-mobile.tsx            # useIsMobile() hook
    │   └── use-toast.ts              # Toast utility hook
    │
    ├── types/
    │   └── resume.ts                 # TypeScript interfaces for resume data
    │
    ├── assets/                       # Static image assets
    └── test/                         # Vitest test files
```

---

## 4. Routing & Navigation Architecture

### Route Table (`src/App.tsx`)

| Path | Component | Auth Required | Notes |
|---|---|---|---|
| `/` | `Landing` | No | Public landing page |
| `/features` | `Features` | No | Feature showcase |
| `/demo` | `Demo` | No | Demo hub with mock data |
| `/demo/resume-builder` | `ResumeBuilder` | No | `isDemo={true}` prop passed |
| `/demo/analysis` | `Analysis` | No | `isDemo={true}` prop passed |
| `/demo/job-matcher` | `JobMatcher` | No | `isDemo={true}` prop passed |
| `/login` | `Login` | No | |
| `/register` | `Register` | No | |
| `/forgot-password` | `ForgotPassword` | No | |
| `/reset-password/:uid/:token` | `ResetPassword` | No | URL params: uid, token |
| `/verify-email/:uid/:token` | `VerifyEmail` | No | URL params: uid, token |
| `/dashboard` | `DashboardLayout` → `Dashboard` | **Yes** | Index child route |
| `/dashboard/resume-builder` | `DashboardLayout` → `ResumeBuilder` | **Yes** | Create new resume |
| `/dashboard/resume-builder/:id` | `DashboardLayout` → `ResumeBuilder` | **Yes** | Edit existing resume by ID |
| `/dashboard/analysis` | `DashboardLayout` → `Analysis` | **Yes** | |
| `/dashboard/job-matcher` | `DashboardLayout` → `JobMatcher` | **Yes** | |
| `/dashboard/profile` | `DashboardLayout` → `Profile` | **Yes** | |
| `*` | `NotFound` | No | 404 fallback |

### Routing Implementation Details
- Uses **React Router v6** with `BrowserRouter`
- All routes wrapped in `<AnimatePresence mode="wait">` from Framer Motion for page transitions
- Each route wrapped in `<PageTransition>` component
- Protected routes wrapped in `<AuthRoute>` which checks `localStorage.getItem('token')`
- Dashboard routes use **nested routing** inside `DashboardLayout` (Navbar + `<Outlet />`)
- If unauthenticated and accessing a protected route, redirects to `/login` preserving the intended `from` location in router state

### `isDemo` Prop
Demo routes pass `isDemo={true}` to `ResumeBuilder`, `Analysis`, and `JobMatcher`. This prop suppresses real API calls and instead uses hardcoded mock data.

---

## 5. Design System & Styling

### Color Tokens (`src/index.css`)
All colors are defined as HSL CSS custom properties:

```css
/* Core Background */
--background: 220 14% 96%;      /* Soft off-white / pearl */
--foreground: 220 30% 12%;      /* Near-black text */

/* Cards */
--card: 0 0% 100%;              /* Pure white cards */
--card-foreground: 220 30% 12%;

/* Primary Accent — Cyan/Teal */
--primary: 188 86% 40%;
--primary-foreground: 0 0% 100%;

/* Secondary */
--secondary: 220 15% 96%;
--secondary-foreground: 220 30% 12%;

/* Muted */
--muted: 220 15% 96%;
--muted-foreground: 220 10% 46%;

/* Status Colors */
--success: 152 65% 35%;         /* Green */
--warning: 35 95% 55%;          /* Amber */
--destructive: 0 84% 60%;       /* Red */
--info: 210 80% 55%;            /* Blue */

/* Brand */
--navy: 220 30% 12%;
--navy-light: 220 20% 30%;
--gradient-start: 188 86% 45%;
--gradient-end: 200 80% 55%;

/* Border, Input */
--border: 220 15% 90%;
--input: 220 15% 90%;
--ring: 188 86% 40%;

/* Radius */
--radius: 1rem;
```

> **Note:** The `:root` and `.dark` selectors share the same tokens — the current theme is light-mode only. The `.dark` class selector uses identical values, effectively making dark mode match light mode.

### Custom Utility Classes

| Class | Description |
|---|---|
| `.gradient-text` | Cyan-to-teal gradient applied to text via `background-clip: text` |
| `.gradient-bg` | Full cyan-to-teal gradient background |
| `.gradient-bg-subtle` | 8% opacity gradient background |
| `.glass-card` | `bg-white/60 backdrop-blur-3xl border border-white/60 shadow-xl` — glassmorphism card |
| `.glass-panel` | `bg-white/70 backdrop-blur-3xl border-b border-white/50` — used for navbar |
| `.shadow-glow` | Cyan glow shadow: `0 0 40px -5px hsl(var(--primary) / 0.3)` |
| `.shadow-card` | Subtle card elevation shadow |
| `.shadow-card-hover` | Elevated cyan-tinted hover shadow with `-4px` Y transform |

### Typography
- **Body font:** `Plus Jakarta Sans` (weights 300–800 loaded via fontsource)
- **Arabic font:** `Noto Kufi Arabic` (applied when `dir="rtl"`)
- Font applied to `body` in global CSS

### Animations (Framer Motion)
All motion variants are defined locally in each component:
- **Page transitions:** `PageTransition.tsx` wraps each route (opacity/Y fade)
- **Stagger container:** Used in `Landing.tsx` and `Dashboard.tsx` for cascading card reveals
- **Spring physics:** Resume cards animate in with `type: "spring", stiffness: 300, damping: 24`
- **Scroll-triggered animations:** Landing page sections use `whileInView` with `viewport={{ once: true }}`
- **Hover animations:** Feature cards in Landing use `hover:-translate-y-2`

### Print Styles
`src/index.css` includes print media query that hides everything except `#resume-preview-container`, making Ctrl+P export the resume cleanly.

---

## 6. Pages — Detailed Specification

### 6.1 Landing Page (`/`)
**File:** `src/pages/Landing.tsx`
**Auth:** Public
**Uses:** `Navbar` (variant=`landing`), `framer-motion`, i18n

#### Sections (in order):

**1. Navbar**
- See Navbar section below (landing variant)

**2. Hero Section**
- Full-viewport-height section (`min-h-[90vh]`)
- 2-column grid on desktop (`lg:grid-cols-2`), single column on mobile
- Left column (animated with stagger):
  - Badge: "AI-Powered Resume Builder" (`hero.badge`) with Sparkles icon
  - `<h1>` with gradient text on highlighted portion: `hero.title` + `hero.titleHighlight`
  - Description paragraph: `hero.description`
  - Two CTAs:
    - Primary: "Get Started Free" → links to `/dashboard`
    - Secondary (outline): "Watch Demo" → links to `/demo`
  - Social proof: "No credit card required" + "3,000+ resumes created" (`hero.social1`, `hero.social2`) with green checkmarks

**3. Features Section** (`id="features"`)
- Centered heading: `features.title`
- 4-column responsive grid (`sm:grid-cols-2 lg:grid-cols-4`)
- Feature cards (glass-card, hover lift with shadow-card-hover):
  - ATS Analysis (Target icon): `features.ats`, `features.atsDesc`
  - AI Enhancement (Sparkles icon): `features.ai`, `features.aiDesc`
  - Job Matching (Users icon): `features.match`, `features.matchDesc`
  - Export Options (Download icon): `features.export`, `features.exportDesc`
- Each card: gradient-bg icon container + title + description

**4. Why Choose CYRA Section**
- Centered heading: `why.title`
- Description: `why.description`
- 2-column grid of 6 benefit points (`why.1` through `why.6`)
- Each point: glass-card row with green CheckCircle icon + bold text
- CTA button below: "Get Started Free" → `/dashboard`

**5. CTA Banner Section**
- Rounded-3xl gradient-bg banner
- Title: `cta.title`
- Description: `cta.description`
- Button (secondary/navy): `cta.button` → `/dashboard`

**6. Footer**
- 4-column grid (`md:grid-cols-4`)
- Column 1: CYRA logo (gradient-text) + `footer.description`
- Column 2: Product links (Resume Builder, ATS Analysis, Job Matcher) → actual routes
- Column 3: Company links (About, Blog, Careers) → `#` anchors
- Column 4: Legal links (Privacy, Terms) → `#` anchors
- Copyright line: `© {year} CYRA. {footer.rights}`

---

### 6.2 Dashboard (`/dashboard`)
**File:** `src/pages/Dashboard.tsx`
**Auth:** Protected (via `AuthRoute`)
**Data:** Fetches from `GET /api/resumes/` via `useQuery`

#### Layout
Container: `max-w-[1400px] py-12 md:py-20`

#### States

**Loading State:**
- Skeleton cards in a responsive grid (3 placeholder cards)
- Grid: `sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4`

**Error State:**
- Red error card: "Failed to load resumes"

**Empty State:**
- FileText icon (large, muted)
- `dashboard.empty` message
- `dashboard.emptyDesc` description
- "Create Your First Resume" button → `/dashboard/resume-builder`

**Loaded State (Resume Cards):**
- Animated grid with Framer Motion stagger (stagger: 0.1s, spring animation)
- Grid: `sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4`

#### Resume Card Anatomy (`glass-card`, hover shadow-card-hover)
- **Icon:** FileText in `bg-primary/10` rounded square
- **Title:**
  - Default: `resume.name` displayed in CardTitle
  - Hover to reveal: small pencil Edit icon appears next to title
  - Click edit icon → inline rename mode (Input field + Check/X buttons)
  - Rename via Enter key or Check button; cancel with Escape or X button
  - Rename calls `PATCH /api/resumes/{id}/` with `{ name }`, invalidates cache
- **Subtitle:** Extracted from `resume.content` JSON (`parsed.experiences[0].title || parsed.personal.name || 'No title set'`)
- **Delete Button:** Trash2 icon top-right corner, calls `DELETE /api/resumes/{id}/delete/`
- **Metadata rows:**
  - Created date: `Calendar` icon + `new Date(resume.created_at).toLocaleDateString()`
  - ATS Analyzed date (if `resume.ats_analysis_date` exists): date + Score badge
  - Job Matched date (if `resume.job_match_date` exists): date + Match badge
- **Action Button:** "Edit" (outline) → `/dashboard/resume-builder/${resume.id}`

#### Header Area
- Title: `dashboard.title` (h1, 4xl font-extrabold)
- Subtitle: `dashboard.subtitle`
- "Create New Resume" button (primary with Plus icon) → `/dashboard/resume-builder`

---

### 6.3 Resume Builder (`/dashboard/resume-builder`, `/dashboard/resume-builder/:id`)
**File:** `src/pages/ResumeBuilder.tsx` (37KB — largest page)
**Props:** `isDemo?: boolean`
**Auth:** Protected (demo routes are public)

#### Layout
Two-column split:
- **Left (editor):** Scrollable collapsible sections
- **Right (live preview):** A4-sized preview with zoom controls

On mobile: stacked (editor above preview)

#### Header
- Title: "Resume Builder"
- Auto-save status indicator
- Buttons: "Save Draft", "Export PDF"

#### Editor Sections (Collapsible)
Each section has a clickable header with a chevron icon that rotates when expanded.

1. **Personal Information**
   - Full Name, Email, Phone, Location, LinkedIn URL, Website URL
   - AI suggestion button (lightbulb icon)

2. **Professional Summary**
   - Textarea for summary text
   - AI suggestion button

3. **Work Experience** (repeatable)
   - Fields: Job Title, Company, Start Date, End Date
   - "Currently Working" checkbox → hides End Date when checked
   - Job Description textarea
   - "Add Experience" button
   - Remove button per entry
   - AI suggestion button

4. **Education** (repeatable)
   - Fields: Degree, School/University, Graduation Date, GPA (optional), Location
   - "Add Education" button
   - Remove button per entry
   - AI suggestion button

5. **Skills**
   - Text input + "Add" button
   - Skills displayed as removable badges with × button
   - AI suggestion button

6. **Certifications** (repeatable)
   - Fields: Certification Name, Issuing Organization, Issue Date, Credential ID
   - "Add Certification" button + Remove per entry
   - AI suggestion button

7. **Projects** (repeatable)
   - Fields: Project Name, Description, Technologies Used, Project Link, Start Date, End Date
   - "Add Project" button + Remove per entry
   - AI suggestion button

#### Live Preview (Right Panel)
- Header: "Live Preview"
- Zoom controls: `−` / `%` display / `+`
- `id="resume-preview-container"` — targeted by print CSS and html2pdf export
- Renders all resume data in real-time as user types

#### Data Flow
- When `id` param present in URL: loads existing resume via `GET /api/resumes/:id/`
- Auto-saves periodically
- "Save Draft": calls `PUT /api/resumes/:id/` or `POST /api/resumes/create/`
- "Export PDF": uses `html2pdf.js` targeting `#resume-preview-container`

---

### 6.4 ATS Analysis (`/dashboard/analysis`)
**File:** `src/pages/Analysis.tsx`
**Props:** `isDemo?: boolean`
**Auth:** Protected

#### Two-State UI

**Before Analysis:**
- **Upload Resume Card:**
  - Title: "Upload Resume"
  - Tabs: "Upload PDF" | "Paste Text"
  - Tab 1: Drag-and-drop area + file input
  - Tab 2: Textarea with character counter
- **How It Works Card:**
  - 4 numbered steps with icons: Content Parsing → Keyword Analysis → Scoring → Recommendations
- **"Analyze Resume" Button** (primary, full-width)
- Calls `POST /api/ai/analyze/ats/` with FormData

**After Analysis:**
- **ATS Compatibility Score Card:**
  - Large circular/ring progress indicator showing percentage
  - Compatibility level label (Excellent/Good/Fair/Poor)
  - Brief description
- **Detailed Breakdown (2×2 grid):**
  - Keyword Match %
  - Formatting %
  - Content Quality %
  - Overall Score + recommendation
- **Strengths Found Card:** CheckCircle (green) + bulleted list
- **Issues Detected Card:** XCircle (red) + bulleted list with severity indicators
- **Improvement Suggestions Card:**
  - AlertTriangle (orange) icon
  - Numbered suggestions with Priority badge (High/Medium/Low)
  - Code block for suggested text
  - Copy to clipboard button
- **Action Buttons Row:**
  - "Analyze Another Resume" → resets form
  - "Improve with Builder" → `/dashboard/resume-builder`
  - "Download Report" → exports PDF

---

### 6.5 Job Matcher (`/dashboard/job-matcher`)
**File:** `src/pages/JobMatcher.tsx`
**Props:** `isDemo?: boolean`
**Auth:** Protected

#### Two-State UI

**Before Match:**
- **Your Resume Card:**
  - Tabs: "Upload PDF" | "Paste Text"
- **Job Description Card:**
  - Large textarea for job description
- **"Analyze Job Match" Button** (primary, full-width)
- Calls `POST /api/ai/analyze/job-match/` with FormData

**After Match:**
- **Job Match Analysis Card:**
  - Large "Overall Match Score" percentage
  - Progress bar
  - 3-metric summary: Matching Keywords count, Missing Keywords count, Recommendations count
- **Detailed Breakdown (3-column grid):**
  - Skills Match %, Experience Match %, Keyword Match %
- **Matching Keywords Card:** CheckCircle + green badges
- **Missing Keywords Card:** XCircle + badges with importance levels
- **Skill Gap Analysis Card:**
  - Table: Skill name | Your Level | Job Requirement | Gap indicator + progress bars
- **Recommended Actions Card:** TrendingUp (blue) + numbered actionable steps
- **Action Buttons:**
  - "Try Another Job" → resets
  - "Optimize Resume for This Job" → `/dashboard/resume-builder`
  - "Save Job Analysis"

---

### 6.6 Profile Settings (`/dashboard/profile`)
**File:** `src/pages/Profile.tsx`
**Auth:** Protected
**Data:** Fetches from `GET /api/user/profile/`

#### Layout
- Left column (2/3 desktop width): Personal Info, Job Preferences, AI Settings
- Right column (1/3): Saved Resumes, Account Actions
- Mobile: single column stacked

#### Left Column

**1. Personal Information Card**
- 2-column grid of labeled inputs: Full Name, Email, Phone, Location, LinkedIn URL, Portfolio URL

**2. Job Preferences Card**
- Desired Job Title (text input)
- Minimum Salary (number input)
- Remote Work Only (Switch toggle)
- Preferred Industries (Select dropdown)
- Selected industries shown as removable badges

**3. AI Enhancement Settings Card**
- 3 toggle Switches separated by dividers:
  - "Enhance Phrasing" — AI suggests better wording
  - "Auto-Optimize Keywords" — auto-optimize for job matches
  - "Suggest Improvements" — AI tips while building

#### Right Column

**1. Saved Resumes Card**
- List of resumes: name + last modified date + ATS score badge + delete (Trash) icon

**2. Account Actions Card**
- "Export All Data" button (outline)
- "Change Password" button (outline) → opens modal, calls `POST /api/auth/password-change/`
- "Delete Account" button (destructive/red) → confirmation dialog, calls `DELETE /api/auth/user/`

#### Footer
- Full-width "Save Changes" button (primary)
- Calls `PATCH /api/user/profile/` on submit
- Shows success/error toast

---

### 6.7 Login (`/login`)
**File:** `src/pages/Login.tsx`
**Auth:** Public

#### UI
- Centered card (`max-w-md`)
- Title: `auth.loginTitle`
- Description: `auth.loginDesc`
- Fields:
  - Email (with Mail icon, `pl-9`)
  - Password (with Lock icon, `pl-9`)
  - "Forgot password?" link → `/forgot-password` (right-aligned under password)
- Submit button: `auth.signinBtn` with Loader2 spinner while loading
- Footer link: "No account? Register here" → `/register`

#### Logic
- On success: saves `response.token` to `localStorage('token')`, redirects to `from` location (or `/dashboard`)
- On error: shows error toast from API response

---

### 6.8 Register (`/register`)
**File:** `src/pages/Register.tsx`
**Auth:** Public

#### UI
- Centered card (`max-w-md`)
- Fields: Email, Password (min 8 chars), Confirm Password (min 8 chars)
- Submit button with Loader2 spinner
- Client-side validation: passwords must match (else toast error)
- Footer link: "Already have an account? Sign In" → `/login`

#### Logic
- Calls `POST /api/auth/register/` with `{ email, password }`
- On success: saves token, redirects to `/dashboard`

---

### 6.9 Forgot Password (`/forgot-password`)
**File:** `src/pages/ForgotPassword.tsx`
- Email input
- Calls `POST /api/auth/password-reset/` with `{ email }`
- Shows confirmation message after submission

---

### 6.10 Reset Password (`/reset-password/:uid/:token`)
**File:** `src/pages/ResetPassword.tsx`
- New password + confirm password inputs
- Reads `uid` and `token` from URL params
- Calls `POST /api/auth/password-reset/confirm/` with `{ uid, token, password }`

---

### 6.11 Verify Email (`/verify-email/:uid/:token`)
**File:** `src/pages/VerifyEmail.tsx`
- Auto-calls `POST /api/auth/email-verify/confirm/` with `{ uid, token }` on mount
- Shows success or failure state

---

### 6.12 Demo Page (`/demo`)
**File:** `src/pages/Demo.tsx`
- Public, no auth
- Shows an overview hub with mock stats
- Links to `/demo/resume-builder`, `/demo/analysis`, `/demo/job-matcher`
- These routes render the full tool components with `isDemo={true}` to suppress API calls

---

### 6.13 Features Page (`/features`)
**File:** `src/pages/Features.tsx`
- Public marketing page
- Deep-dives into capabilities: AI processing, ATS insights, parsing technology

---

### 6.14 Not Found (`*`)
**File:** `src/pages/NotFound.tsx`
- 404 error page with navigation back to home

---

## 7. Layouts

### DashboardLayout (`src/layouts/DashboardLayout.tsx`)
```tsx
<div className="min-h-screen bg-background">
  <Navbar variant="dashboard" />
  <main>
    <Outlet />
  </main>
</div>
```
- Wraps all `/dashboard/*` routes
- Renders the dashboard-variant Navbar at top
- Child pages render inside `<Outlet />`

---

## 8. Components

### 8.1 Navbar (`src/components/Navbar.tsx`)

**Props:** `variant?: 'landing' | 'dashboard'` (default: `'landing'`)

#### Landing Variant
Rendered on public pages. Applied class: `sticky top-0 z-50 glass-panel`
- Height: `h-16`
- Left: CYRA logo (gradient-text) → links to `/`
- Center/Right (desktop `md:flex`):
  - Features link → `/features`
  - Demo link → `/demo`
  - `LanguageToggle`
  - "Sign In" button → `/login`
- Mobile: hamburger (Menu/X icon) reveals dropdown menu with same links

#### Dashboard Variant
Rendered inside `DashboardLayout`. Applied class: `sticky top-0 z-50 glass-panel`
- Height: `h-14`
- Left: CYRA logo → `/dashboard` + nav links (desktop only)
- Nav links (with active state highlighting: `bg-primary/10 font-medium text-primary`):
  - Dashboard (Home icon) → `/dashboard`
  - Resume Builder (PlusCircle icon) → `/dashboard/resume-builder`
  - ATS Analysis (Target icon) → `/dashboard/analysis`
  - Job Matching (Users icon) → `/dashboard/job-matcher`
- Right: `LanguageToggle` + User dropdown menu:
  - Settings (Settings icon) → `/dashboard/profile`
  - Logout (LogOut icon) → clears `localStorage('token')`, navigates to `/login`
- Mobile: hamburger menu with same nav links

#### Active State Detection
```ts
const isActive = (path: string) => location.pathname === path;
```

#### Logout Logic
```ts
const handleLogout = () => {
  localStorage.removeItem('token');
  navigate('/login');
};
```

---

### 8.2 AuthRoute (`src/components/AuthRoute.tsx`)
```tsx
export function AuthRoute({ children }: { children: ReactNode }) {
  const token = localStorage.getItem('token');
  const location = useLocation();
  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return <>{children}</>;
}
```
- Checks `localStorage` for `token`
- Redirects unauthenticated users to `/login` preserving the original `from` location

---

### 8.3 PageTransition (`src/components/PageTransition.tsx`)
- Wraps each route in Framer Motion animation (opacity/Y fade)
- Used with `AnimatePresence mode="wait"` in `App.tsx`

---

### 8.4 LanguageToggle (`src/components/LanguageToggle.tsx`)
- Simple button toggling between `en` and `ar`
- Calls `setLanguage()` from `useLanguage()` context
- Persists to `localStorage`
- Updates `document.dir` (LTR/RTL)

---

### 8.5 Shadcn/UI Components (`src/components/ui/`)
Configured via `components.json`. Style: New York. All Radix UI primitives.

| Component | Used For |
|---|---|
| `Button` | All actions (variants: default, outline, ghost, destructive, secondary) |
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` | All content containers |
| `Input` | All text/email/number/URL fields |
| `Textarea` | Multi-line text fields |
| `Label` | Form field labels |
| `Badge` | Status chips, skill tags, score labels |
| `Progress` | ATS/match score progress bars |
| `Collapsible` | Resume builder section toggles |
| `Tabs` | Upload/Paste text selection |
| `Avatar` | User profile images |
| `DropdownMenu` | User profile dropdown in Navbar |
| `Select` | Industry selection in Profile |
| `Switch` | Boolean preference toggles in Profile |
| `Skeleton` | Loading placeholders in Dashboard |
| `Toaster` (shadcn) | Toaster provider in App root |
| `Sonner` | Toast notifications (primary system) |
| `Tooltip` | Tooltip provider in App root |

---

## 9. State Management & Data Fetching

### React Query (`@tanstack/react-query`)
`QueryClientProvider` wraps the entire app in `App.tsx`.

**Dashboard — Resume List:**
```ts
useQuery({ queryKey: ['resumes'], queryFn: resumeApi.getAll })
```

**Dashboard — Delete Resume:**
```ts
useMutation({ mutationFn: resumeApi.delete, onSuccess: () => queryClient.invalidateQueries(['resumes']) })
```

**Dashboard — Rename Resume:**
```ts
useMutation({ mutationFn: ({ id, name }) => resumeApi.update(id, { name }), onSuccess: () => queryClient.invalidateQueries(['resumes']) })
```

**Resume Builder — Load Existing:**
```ts
useQuery({ queryKey: ['resume', id], queryFn: () => resumeApi.getById(id), enabled: !!id })
```

### Local Component State (`useState`)
- Form data in all forms and the resume builder
- UI state: editing mode, zoom level, mobile menu open, tabs selection
- Two-state UI toggle in Analysis and JobMatcher (before/after result views)

### Language Context (`src/lib/language-context.tsx`)
```ts
const { t, language, setLanguage, direction } = useLanguage();
```
- `t(key: string)` — returns translated string for current language
- `language` — `'en'` | `'ar'`
- `setLanguage(lang)` — updates language and persists to `localStorage`
- `direction` — `'ltr'` | `'rtl'` (applied as `document.dir`)
- Context provider: `<LanguageProvider>` wraps entire app

---

## 10. TypeScript Types

### `src/types/resume.ts`
```ts
interface PersonalInfo {
  name: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  website: string;
}

interface Experience {
  title: string;
  company: string;
  startDate: string;
  endDate: string;
  current: boolean;      // If true, currently working here
  description: string;
}

interface Education {
  school: string;
  degree: string;
  field?: string;
  gradDate: string;
  gpa: string;
}

interface ResumeData {
  personal: PersonalInfo;
  summary: string;
  experiences: Experience[];
  educations: Education[];
  skills: string[];
}

interface Resume {
  id: number | string;
  name: string;
  content: string;           // JSON.stringify(ResumeData) — stored as string
  created_at: string;
  updated_at?: string;
  ats_analysis_date?: string;
  ats_score?: number;
  job_match_date?: string;
  job_match_score?: number;
}
```

> **Important:** `Resume.content` is a JSON string. Use `JSON.parse(resume.content)` to get the `ResumeData` object.

---

## 11. API Integration

### Base URL
```ts
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
```

### Auth Header
All requests automatically include:
```
Authorization: Token <token>
```
Token is read from `localStorage.getItem('token')`.

### 401 Handler
The response interceptor catches 401 responses, removes the token from localStorage, and logs an error.

### API Modules (`src/lib/api-client.ts`)

#### `authApi`
| Method | Endpoint | Notes |
|---|---|---|
| `register(data)` | `POST /auth/register/` | Returns `{ token }` |
| `login(credentials)` | `POST /auth/login/` | Returns `{ token }` |
| `logout()` | `POST /auth/logout/` | |
| `deleteAccount()` | `DELETE /auth/user/` | |
| `changePassword(data)` | `POST /auth/password-change/` | |
| `requestPasswordReset(data)` | `POST /auth/password-reset/` | |
| `resetPasswordConfirm(data)` | `POST /auth/password-reset/confirm/` | |
| `verifyEmail(data)` | `POST /auth/email-verify/confirm/` | |

#### `resumeApi`
| Method | Endpoint | Notes |
|---|---|---|
| `getAll()` | `GET /resumes/` | Returns array or `{ resumes, results }` |
| `getById(id)` | `GET /resumes/{id}/` | |
| `create(data)` | `POST /resumes/create/` | |
| `update(id, data)` | `PUT /resumes/{id}/` | Used for rename too |
| `delete(id)` | `DELETE /resumes/{id}/delete/` | |
| `exportPdf(id)` | `GET /resumes/{id}/export/` | `responseType: 'blob'` |

#### `analysisApi`
| Method | Endpoint | Content-Type |
|---|---|---|
| `analyzeAts(formData)` | `POST /ai/analyze/ats/` | `multipart/form-data` |
| `analyzeJobMatch(formData)` | `POST /ai/analyze/job-match/` | `multipart/form-data` |

#### `aiApi`
| Method | Endpoint | Notes |
|---|---|---|
| `generateResume(data)` | `POST /ai/generate-resume/` | |
| `enhanceContent(data)` | `POST /ai/enhance-content/` | `{ section_type, content, resume_id? }` |
| `parseResume(data)` | `POST /ai/parse-resume/` | `{ raw_text }` → structured fields |
| `getCourseRecommendations(data)` | `POST /ai/course-recommendations/` | `{ field, limit? }` |

#### `profileApi`
| Method | Endpoint | Notes |
|---|---|---|
| `get()` | `GET /user/profile/` | |
| `update(data)` | `PATCH /user/profile/` | Partial update |

---

## 12. Internationalization (i18n)

**File:** `src/lib/language-context.tsx`

### Usage
```tsx
const { t, language, setLanguage } = useLanguage();
// t('nav.dashboard') → "Dashboard" (EN) | "لوحة التحكم" (AR)
```

### Translation Keys (sample)

| Key | EN | AR |
|---|---|---|
| `nav.dashboard` | Dashboard | لوحة التحكم |
| `nav.builder` | Resume Builder | مُنشئ السيرة الذاتية |
| `nav.analysis` | ATS Analysis | تحليل ATS |
| `nav.matcher` | Job Matching | مطابقة الوظائف |
| `nav.signin` | Sign In | تسجيل الدخول |
| `nav.settings` | Settings | الإعدادات |
| `nav.logout` | Logout | تسجيل الخروج |
| `auth.loginTitle` | Welcome back | مرحبًا بعودتك |
| `dashboard.title` | Resume Dashboard | لوحة السير الذاتية |
| `dashboard.create` | Create New Resume | إنشاء سيرة ذاتية جديدة |
| `hero.badge` | AI-Powered Resume Builder | ... |
| `hero.cta` | Get Started Free | ابدأ مجانًا |

### RTL Support
- When language is `ar`, `document.dir = 'rtl'`
- Body uses Noto Kufi Arabic font
- All layout utilities should consider RTL (Tailwind's `rtl:` variant may be used)

---

## 13. Authentication Flow

### Token Storage
- JWT/DRF Token stored in `localStorage` under key `token`
- Format: `Authorization: Token <value>` (Django Rest Framework style)
- Token persists across browser sessions

### Protected Routes
- `AuthRoute` component checks for token on every render
- If no token: redirect to `/login` with `state.from` = current location
- After login: redirected back to original `from` location

### Session Flow
```
Register
  └─> POST /auth/register/ ─> Save token ─> /dashboard

Login
  └─> POST /auth/login/ ─> Save token ─> from || /dashboard

Logout (Navbar dropdown)
  └─> localStorage.removeItem('token') ─> /login

Auth Page Load
  └─> AuthRoute checks token
      ├── Token present → render page
      └── No token → redirect /login
```

---

## 14. Environment & Setup

### Environment Variables
| Variable | Default | Description |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8000/api` | Backend API base URL |

Create a `.env.local` file in the `frontend/` directory:
```
VITE_API_URL=http://localhost:8000/api
```

### Running Locally
```bash
cd frontend
npm install
npm run dev        # Starts Vite dev server (usually http://localhost:5173)
```

### Building
```bash
npm run build      # Production build
npm run preview    # Preview production build
```

### Testing
```bash
npm run test       # Run all tests (vitest)
npm run test:watch # Watch mode
```

### Docker
The frontend has a `Dockerfile` and `.dockerignore`. It is part of the project's `docker-compose.yml`.

---

## Appendix: Key Implementation Notes for Redesign

These notes are critical for correctly applying the Stitch design without breaking existing logic:

1. **Keep `isDemo` prop** on `ResumeBuilder`, `Analysis`, and `JobMatcher` — it suppresses API calls in demo routes.

2. **Keep `AuthRoute`** wrapping all `/dashboard/*` routes — routes must stay protected.

3. **Keep the `DashboardLayout`** shell with `<Navbar variant="dashboard" />` + `<Outlet />` — nested routing depends on it.

4. **The `Resume.content` field is a JSON string** — always `JSON.parse()` before reading resume data fields.

5. **The `Navbar` has two variants** (`landing` vs `dashboard`) — do not merge into one static component, they serve different contexts.

6. **React Query keys must stay consistent** — `['resumes']` is used across Dashboard mutations; changing it breaks cache invalidation.

7. **The `#resume-preview-container` ID is required** — both the print CSS and `html2pdf.js` export target this ID on the live preview element.

8. **Sonner (`<Sonner />`) is the toast system** — `toast.success()` and `toast.error()` from `sonner` package. The shadcn `<Toaster />` is also mounted but Sonner is primary.

9. **Font stacks are order-sensitive** — English pages use Plus Jakarta Sans; RTL Arabic pages use Noto Kufi Arabic → Plus Jakarta Sans fallback.

10. **Color system is token-based** — all colors reference CSS custom properties (e.g., `hsl(var(--primary))`) not raw hex/rgb values. New design must use or extend these tokens.
