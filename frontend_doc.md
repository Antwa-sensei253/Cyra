# CYRA Frontend Functionality Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [Directory Structure](#directory-structure)
4. [Core Pages](#core-pages)
5. [Components](#components)
6. [State Management](#state-management)
7. [User Interactions](#user-interactions)
8. [Features](#features)
9. [Internationalization](#internationalization)
10. [API Integration](#api-integration)

---

## Project Overview

CYRA is a modern web application designed to help job seekers create ATS-optimized resumes using AI technology. The frontend provides an intuitive interface for resume creation, analysis, job matching, and profile management.

**Key Goals:**
- Enable users to build professional resumes
- Analyze resume compatibility with ATS systems
- Match resumes against job descriptions
- Provide AI-powered suggestions
- Support multiple languages (English & Arabic)
- Fully responsive design for mobile, tablet, and desktop

---

## Tech Stack

- **Framework:** next.js or react, you select which one is better to work flawlessly and easily
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **UI Components:** Shadcn/ui
- **Icons:** Lucide React
- **Fonts:** Geist Sans, Noto Kufi Arabic
- **Language Support:** Custom context-based i18n
- **State Management:** React Hooks + Context API

---

## Directory Structure

```
project/
├── app/
│   ├── page.tsx                    # Landing page
│   ├── layout.tsx                  # Root layout
│   ├── globals.css                 # Global styles
│   ├── /dashboard/
│   │   ├── layout.tsx              # Dashboard wrapper
│   │   ├── page.tsx                # Dashboard home
│   │   ├── /resume-builder/
│   │   │   └── page.tsx            # Resume creation/editing
│   │   ├── /analysis/
│   │   │   └── page.tsx            # ATS analysis page
│   │   ├── /job-matcher/
│   │   │   └── page.tsx            # Job matching page
│   │   └── /profile/
│   │       └── page.tsx            # User profile settings
│   └── /demo/
│       ├── layout.tsx              # Demo layout
│       └── page.tsx                # Demo dashboard with mock data
├── components/
│   ├── navbar.tsx                  # Main navigation
│   ├── language-toggle.tsx         # Language switcher
│   ├── /ui/                        # Shadcn/ui components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── textarea.tsx
│   │   ├── badge.tsx
│   │   ├── collapsible.tsx
│   │   └── ... (other UI components)
│   └── theme-provider.tsx          # Theme configuration (removed)
├── lib/
│   ├── language-context.tsx        # i18n context & translations
│   ├── api-client.ts               # API client utilities
│   └── utils.ts                    # Helper utilities
└── public/
    └── images/
        └── hero-dashboard-ui.jpg   # Hero section image

```

---

## Core Pages

### 1. Landing Page (`/app/page.tsx`)

**Purpose:** Introduce CYRA to new visitors and convert them to users.

**Sections:**
- **Header/Navbar:** Logo, navigation links (Features, Demo, Sign In), language toggle
- **Hero Section:** 
  - Badge: "AI-Powered Resume Builder"
  - Main headline with gradient text
  - Description paragraph
  - Two CTAs: "Get Started Free" (primary), "Watch Demo" (secondary with black background)
  - Social proof: "No credit card required", "3,000+ resumes created"
  - Hero image showcasing dashboard interface
  
- **Features Section:**
  - Centered title: "Everything You Need to Land Your Dream Job"
  - 4-column grid of feature cards (responsive: 1 col mobile → 2 cols tablet → 4 cols desktop)
  - Each card: Icon, title, description
  - Features: ATS Analysis, AI Enhancement, Job Matching, Export Options

- **Why Choose CYRA Section:**
  - Title and description
  - 6 benefit checkpoints (2x3 grid on desktop, stacked on mobile)
  - "Get Started Free" CTA button

- **Call-to-Action Section:**
  - Large headline prompting action
  - Supporting text
  - Primary CTA button

- **Footer:**
  - Logo and company description (left)
  - 3 link columns: Product, Company, Legal (center)
  - Copyright notice (bottom)
  - Social media icons: Twitter, LinkedIn (right)

**Responsive Behavior:**
- Mobile: Full-width, single column, hamburger menu, centered text
- Tablet: 2-column layouts, larger spacing
- Desktop: Multi-column layouts, side-by-side hero, expanded navigation

---

### 2. Dashboard Home (`/app/dashboard/page.tsx`)

**Purpose:** Central hub for resume management and quick access to tools.

**Key Elements:**
- **Welcome Header:** 
  - Page title: "Resume Dashboard"
  - Subtitle describing the page purpose
  - "Create New Resume" primary CTA button

- **My Resumes Section:**
  - Title: "My Resumes"
  - Responsive grid layout:
    - Mobile: 1 column
    - Tablet: 2 columns
    - Desktop: 3 columns
  
  - **Resume Cards (if resumes exist):**
    - Document icon (FileText)
    - Resume title (editable name)
    - Target company/position
    - ATS score with color-coded percentage (green/amber/red)
    - Status badge: "Optimized" | "Good" | "Needs Work"
    - Last edited timestamp with calendar icon
    - Progress bar showing ATS compatibility (0-100%)
    - Action buttons: Edit, Download, View
    - Hover effect reveals delete option
  
  - **Empty State (no resumes):**
    - Large document icon
    - Message: "You haven't created any resumes yet"
    - "Create Your First Resume" button
    - Supporting explanation text

**Interactions:**
- Click resume card title to edit name
- Click "Edit" button → opens resume builder
- Click "Download" button → exports resume as PDF
- Click "View" button → opens resume preview modal
- Hover to reveal delete option

---

### 3. Resume Builder (`/app/dashboard/resume-builder/page.tsx`)

**Purpose:** Create and edit resume content with real-time visual feedback.

**Layout:** Two-column grid (editor left, preview right)
- Mobile: Single column (editor stacked above preview)
- Desktop: Side-by-side layout

**Header Controls:**
- Page title: "Resume Builder"
- Auto-save status indicator (shows "Auto-saved" + timestamp)
- Buttons: "Save Draft", "Export PDF"

**Left Panel - Resume Editor:**

Collapsible sections organized by resume category:

1. **Personal Information**
   - Fields: Full Name, Email, Phone, Location, LinkedIn URL, Website
   - AI suggestion button (lightbulb icon)

2. **Professional Summary**
   - Field: Summary textarea
   - AI suggestion button

3. **Work Experience**
   - Repeatable entries with fields:
     - Job Title, Company, Start Date, End Date
     - "Currently Working" checkbox (hides end date when checked)
     - Job Description (textarea)
   - "Add Experience" button
   - Remove button for each entry
   - AI suggestion button

4. **Education**
   - Repeatable entries with fields:
     - Degree, School/University, Graduation Date
     - GPA (optional), Location
   - "Add Education" button
   - Remove button for each entry
   - AI suggestion button

5. **Skills**
   - Text input field for skill name
   - "Add" button to add skill to list
   - Skills display as removable badges with "X" button
   - Skills stored as array
   - AI suggestion button

6. **Certifications**
   - Repeatable entries with fields:
     - Certification Name, Issuing Organization
     - Issue Date, Credential ID
   - "Add Certification" button
   - Remove button for each entry
   - AI suggestion button

7. **Projects**
   - Repeatable entries with fields:
     - Project Name, Project Description
     - Technologies Used, Project Link
     - Start Date, End Date
   - "Add Project" button
   - Remove button for each entry
   - AI suggestion button

**Right Panel - Live Preview:**
- Title: "Live Preview"
- Zoom controls: "Zoom Out" (-), percentage display, "Zoom In" (+)
- A4-sized resume page preview
- Real-time rendering of all editor content
- Professional formatting with proper spacing

**Interactions:**
- Click section header to expand/collapse
- Chevron icon rotates to show state
- "Add" buttons create new entry fields
- Live preview updates as user types (no save required for preview)
- "Save Draft" persists data
- "Export PDF" downloads resume

---

### 4. ATS Analysis (`/app/dashboard/analysis/page.tsx`)

**Purpose:** Analyze resume compatibility with Applicant Tracking Systems.

**Two-State UI:**

**Before Analysis:**
- **Upload Resume Card:**
  - Title: "Upload Resume"
  - Tabs: "Upload PDF" | "Paste Text"
  - Drag-and-drop area for PDF files
  - File input button
  - Character counter for text input

- **How It Works Card:**
  - 4 numbered steps with icons:
    1. Content Parsing - Extract resume data
    2. Keyword Analysis - Compare keywords
    3. Scoring - Calculate compatibility
    4. Recommendations - Generate suggestions

- **Analyze Resume Button** (primary CTA, full width)

**After Analysis:**
- **ATS Compatibility Score Card:**
  - Large circular progress indicator (percentage)
  - Compatibility level text (Excellent/Good/Fair/Poor)
  - Brief description

- **Detailed Breakdown Cards (2x2 grid):**
  - Keyword Match: percentage + progress bar
  - Formatting: percentage + progress bar
  - Content Quality: percentage + progress bar
  - Overall Score: summary with recommendation

- **Strengths Found Card:**
  - Icon: CheckCircle (green)
  - Bulleted list of identified strengths
  - Supporting explanations

- **Issues Detected Card:**
  - Icon: XCircle (red)
  - Bulleted list of identified issues
  - Severity indicators

- **Improvement Suggestions Card:**
  - Icon: AlertTriangle (orange)
  - Numbered list of actionable suggestions
  - Each suggestion includes:
    - Priority badge (High/Medium/Low)
    - Suggestion text
    - Suggested text code block
    - Copy button to clipboard

- **Bottom Action Buttons:**
  - "Analyze Another Resume" - Resets form
  - "Improve with Builder" - Opens resume builder
  - "Download Report" - Exports as PDF

---

### 5. Job Matching (`/app/dashboard/job-matcher/page.tsx`)

**Purpose:** Match resume against specific job descriptions.

**Two-State UI:**

**Before Match:**
- **Your Resume Card:**
  - Title: "Your Resume"
  - Tabs: "Upload PDF" | "Paste Text"
  - File input and textarea options

- **Job Description Card:**
  - Title: "Job Description"
  - Large textarea for job description input

- **Analyze Job Match Button** (primary CTA, full width)

**After Match:**
- **Job Match Analysis Card:**
  - Title: "Job Match Analysis"
  - Large percentage display: "Overall Match Score"
  - Progress bar
  - 3-metric grid showing:
    - Matching Keywords: [count]
    - Missing Keywords: [count]
    - Recommendations: [count]

- **Detailed Match Breakdown (3-column grid):**
  - Skills Match: percentage + progress bar
  - Experience Match: percentage + progress bar
  - Keyword Match: percentage + progress bar

- **Matching Keywords Card:**
  - Icon: CheckCircle (green)
  - Keywords displayed as colored badges
  - Count of matching keywords

- **Missing Keywords Card:**
  - Icon: XCircle (red)
  - Missing keywords displayed as badges
  - Importance level indicators
  - Count of missing keywords

- **Skill Gap Analysis Card:**
  - Title: "Skill Gap Analysis"
  - Table/list showing:
    - Skill name
    - Current level (Your level)
    - Required level (Job requirement)
    - Visual comparison progress bars
    - Gap indicator

- **Recommended Actions Card:**
  - Icon: TrendingUp (blue)
  - Numbered list of specific recommendations
  - Actionable steps for improvement
  - Job-specific advice

- **Bottom Action Buttons:**
  - "Try Another Job" - Resets form
  - "Optimize Resume for This Job" - Opens builder
  - "Save Job Analysis" - Saves analysis

---

### 6. Profile Settings (`/app/dashboard/profile/page.tsx`)

**Purpose:** Manage user information, preferences, and account settings.

**Layout:** 3-column (or stacked on mobile/tablet)

**Left Column (2/3 width on desktop):**

1. **Personal Information Card:**
   - Title: "Personal Information"
   - 2-column grid of inputs:
     - Full Name, Email
     - Phone, Location
     - LinkedIn Profile URL, Portfolio/Website URL
   - Each field has associated label

2. **Job Preferences Card:**
   - Title: "Job Preferences"
   - Text input: Desired Job Title
   - Number input: Minimum Salary
   - Toggle switch: Remote Work Only
   - Select/dropdown: Preferred Industries
   - Selected industries display as removable badges

3. **AI Enhancement Settings Card:**
   - Title: "AI Enhancement Settings"
   - 3 toggle switches:
     1. "Enhance Phrasing" - AI suggests better wording
     2. "Auto-Optimize Keywords" - Auto-optimize for job matches
     3. "Suggest Improvements" - Get AI tips while building
   - Each separated by divider line

**Right Column (1/3 width on desktop):**

1. **Saved Resumes Card:**
   - Title: "Saved Resumes"
   - List of saved resumes showing:
     - Resume name (primary text)
     - Last modified date/time (secondary text)
     - ATS score badge (colored)
     - Delete button (trash icon) for each resume

2. **Account Actions Card:**
   - Title: "Account Actions"
   - Buttons:
     - "Export All Data" - Downloads all user data
     - "Change Password" - Opens password change modal
     - "Delete Account" - Opens confirmation dialog (red/destructive style)

**Bottom Section:**
- Full-width "Save Changes" button (primary CTA)
- Persists all profile changes

**Interactions:**
- Form fields are editable
- Switches toggle instantly
- Badges can be removed
- Delete buttons remove items
- Save button persists all changes
- Success/error feedback after save

---

### 7. Demo Page (`/app/demo/page.tsx`)

**Purpose:** Showcase CYRA with mock data without backend integration.

**Sections:**
- **Welcome Header:** Title, description, CTA button
- **Quick Stats Cards (3-column grid, responsive):**
  - Total Resumes Created
  - Average ATS Score
  - Number of Optimized Resumes

- **Feature Showcase (2-column layout):**
  - Highlighted CYRA features with descriptions
  - Icons and visual indicators

- **Mock Resume Cards (3-column grid, responsive):**
  - Resume 1: Ahmed's Resume (92% ATS score, Optimized)
  - Resume 2: Sarah's Resume (78% ATS score, Good)
  - Resume 3: John's Resume (85% ATS score, Needs Work)
  - Click-to-expand to see strengths and analytics
  - Edit, Download, View buttons

---

## Components

### Navbar Component (`components/navbar.tsx`)

**Features:**
- Sticky positioning at top (z-50)
- Logo (clickable, links to dashboard or home)
- Navigation links with active state highlighting
- User profile dropdown menu
- Language toggle button (no theme toggle - light mode only)
- Mobile hamburger menu that collapses navigation
- RTL support with proper spacing for Arabic

**Navigation Links:**
- Dashboard (home icon)
- Resume Builder (plus icon)
- ATS Analysis (target icon)
- Job Matching (users icon)

**User Dropdown Menu:**
- Profile link
- Settings link
- Logout button

**Responsive:**
- Desktop: Full nav links visible, user menu dropdown
- Mobile: Hamburger menu with dropdown navigation

---

### Language Toggle (`components/language-toggle.tsx`)

**Functionality:**
- Simple button to switch between English (EN) and Arabic (AR)
- Updates entire application language instantly
- Persists language preference
- Updates document direction (LTR/RTL) automatically

---

### UI Components (from Shadcn/ui)

**Button**
- Variants: primary (solid), secondary (outline), ghost, destructive
- Sizes: sm, md (default), lg
- Used for all interactive actions

**Card**
- Container for grouping related content
- Sub-components: CardHeader, CardTitle, CardDescription, CardContent, CardFooter
- Used for all major content sections

**Input**
- Text, email, number, date, URL input fields
- Used throughout forms

**Textarea**
- Multi-line text input
- Used for summaries, descriptions, job descriptions

**Label**
- Form field labels with accessibility
- Associated with inputs via htmlFor

**Badge**
- Small tags/labels for status, skills, priorities
- Variants: colored (success, warning, error, info)
- Closeable variant with X button

**Progress**
- Progress bars showing percentage values (0-100%)
- Used for ATS scores, skill matching

**Collapsible**
- Expandable/collapsible sections
- Smooth slide animation
- Used in resume builder for section organization

**Tabs**
- Tab-based navigation
- Used for upload/paste text selection

**Avatar**
- User profile images
- Fallback to initials

**Dropdown Menu**
- Menu for navigation and actions
- Used for user profile menu

**Select**
- Dropdown selection input
- Used for industry selection, categories

**Switch**
- Toggle switch for boolean options
- Used for preferences (remote work, AI settings)

---

## State Management

### Language Context (`lib/language-context.tsx`)

**Purpose:** Manage language state across the entire application.

**Context Provides:**
- `language`: Current language ('en' or 'ar')
- `setLanguage(lang)`: Function to change language
- `t(key)`: Translation function
- `direction`: Document direction ('ltr' or 'rtl')

**Translation Structure:**
```javascript
{
  "en": {
    "nav.dashboard": "Dashboard",
    "nav.builder": "Resume Builder",
    ...
  },
  "ar": {
    "nav.dashboard": "لوحة التحكم",
    "nav.builder": "مُنشئ السيرة الذاتية",
    ...
  }
}
```

**Usage:**
```javascript
const { t } = useLanguage();
<h1>{t("nav.dashboard")}</h1>
```

**Persistence:**
- Language preference saved to localStorage
- Applies to all pages and components

---

### Local Component State

**Resume Builder:**
- `resumeData`: All form inputs (personal info, experience, education, skills, etc.)
- `zoom`: Preview zoom level
- Updates in real-time for live preview

**Dashboard:**
- Mock data for demo mode with sample resumes
- No external state library needed for simple UI state

---

## User Interactions

### Navigation Flow

1. **Landing Page → Dashboard:**
   - Click "Get Started Free" button
   - Redirects to /dashboard (or auth if needed)

2. **Dashboard → Resume Builder:**
   - Click "Create New Resume" button
   - Or click "Edit" on existing resume card
   - Opens /dashboard/resume-builder

3. **Dashboard → ATS Analysis:**
   - Click link or navigate to /dashboard/analysis
   - Upload resume or paste text
   - View detailed analysis results

4. **Dashboard → Job Matching:**
   - Navigate to /dashboard/job-matcher
   - Input resume and job description
   - View match analysis and recommendations

5. **Dashboard → Profile:**
   - Click profile dropdown → Settings
   - Or navigate to /dashboard/profile
   - Edit personal info, preferences, AI settings

### Resume Builder Interactions

1. **Add Content:**
   - Type in text fields
   - Click "Add" buttons for repeatable items
   - Live preview updates automatically

2. **Remove Items:**
   - Click "X" button on skill badges
   - Click "Remove" button on experience/education entries

3. **Save Progress:**
   - Auto-save indicator shows status
   - Click "Save Draft" to manually save
   - Click "Export PDF" to download

### Analysis Interactions

1. **Upload Resume:**
   - Drag and drop PDF file
   - Or select file from browser
   - Or paste resume text in textarea

2. **View Results:**
   - See overall score with circular indicator
   - View detailed breakdown cards
   - Read suggestions with copy buttons
   - Click "Copy" to copy suggested text

3. **Take Action:**
   - Click "Improve with Builder" to edit resume
   - Click "Download Report" to export analysis
   - Click "Analyze Another" to start over

---

## Features

### Resume Creation
- Multi-section form with collapsible sections
- Repeatable entries for experience, education, certifications, projects
- Dynamic skill addition/removal
- Real-time live preview
- Auto-save status tracking
- PDF export functionality
- Drag-and-drop form organization (ready for implementation)

### ATS Analysis
- Resume file upload (PDF support)
- Text paste option
- Comprehensive ATS scoring (0-100%)
- Multi-dimensional scoring:
  - Keyword Match
  - Formatting Quality
  - Content Quality
- Issue identification with severity
- Actionable improvement suggestions
- Copy-paste ready suggestions

### Job Matching
- Resume + Job Description input
- Overall match percentage
- Component-based scoring:
  - Skills Match
  - Experience Match
  - Keyword Match
- Skill gap analysis with proficiency levels
- Missing keyword identification
- Tailored recommendations

### Dashboard Management
- View all created resumes
- Resume cards with ATS scores
- Status badges (Optimized, Good, Needs Work)
- Quick actions (Edit, Download, View)
- Empty state guidance for new users
- Responsive grid layout

### Profile Management
- Personal information editing
- Job preference configuration
- AI enhancement settings (toggles)
- Saved resume management
- Account actions (export, password change, delete)
- Data persistence

### Internationalization
- Full English and Arabic support
- RTL layout for Arabic
- Automatic document direction switching
- All UI text translatable
- Language toggle button in navbar
- Persistent language preference

---

## API Integration

### Expected Backend Endpoints

**Authentication:**
- POST `/api/auth/register`
- POST `/api/auth/login`
- POST `/api/auth/logout`

**Resume Management:**
- GET `/api/resumes` - List user's resumes
- POST `/api/resumes` - Create new resume
- GET `/api/resumes/{id}` - Get specific resume
- PUT `/api/resumes/{id}` - Update resume
- DELETE `/api/resumes/{id}` - Delete resume
- GET `/api/resumes/{id}/export` - Export as PDF

**Analysis:**
- POST `/api/analyze/ats` - Analyze resume for ATS
- POST `/api/analyze/job-match` - Match resume vs job

**User Profile:**
- GET `/api/user/profile` - Get user information
- PUT `/api/user/profile` - Update user information

### API Client (`lib/api-client.ts`)

Provides utility functions for all API calls with:
- Automatic authentication header injection
- Error handling and logging
- Request/response transformation
- Token management

---

## Key Technologies & Patterns

### TypeScript
- Full type safety across all components
- Interfaces for data structures
- Proper typing for props and state

### Tailwind CSS
- Mobile-first responsive design
- Utility-first approach
- Custom spacing and sizing
- Consistent color system

### React Hooks
- `useState` for component state
- `useContext` for language context
- `useEffect` for side effects
- `useCallback` for memoization

### Accessibility
- Semantic HTML (main, header, section, nav)
- ARIA labels on interactive elements
- Screen-reader friendly text
- Keyboard navigation support
- Proper color contrast

### Performance
- Lazy component rendering
- Optimized image loading
- Efficient form updates
- Real-time preview without lag

---

## Installation & Setup

1. Clone repository
2. Install dependencies: `npm install`
3. Create `.env.local` with API endpoint
4. Run development server: `npm run dev`
5. Visit `http://localhost:3000`

---

## File Size & Performance

- Lightweight components (no heavy dependencies)
- Optimized bundle size
- Fast page load times
- Smooth interactions
- Responsive performance across devices

---

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

---

## Future Enhancements

- Real-time collaboration
- Advanced drag-and-drop section reordering
- AI-powered content suggestions
- Multiple resume templates
- Export to Word/Google Docs
- Advanced analytics dashboard
- Integration with LinkedIn
- Bulk resume operations
- Advanced search filters

---

This documentation covers all frontend functionality, user interactions, and technical implementation details for the CYRA application.
