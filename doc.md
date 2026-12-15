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

### 6. Profile Settings (`/src/pages/Profile.tsx`)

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

### 7. Core Auth Pages (`/src/pages/Login.tsx`, etc.)

**Purpose:** Manage user access and registration. Includes standard flows for:
- Login (`/login`)
- Register (`/register`)
- Password Reset/Forgot (`/reset-password`, `/forgot-password`)
- Email Verification (`/verify-email`)

---

### 8. Demo Page (`/src/pages/Demo.tsx`)

**Purpose:** Showcase CYRA with mock data without requiring authentication or backend integration. Allows `/demo/resume-builder`, `/demo/analysis`, and `/demo/job-matcher` sub-routes via props (`isDemo={true}`).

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
  - Mock interactive resumes demonstrating "Optimized", "Good", and "Needs Work" statuses.

---

### 9. Features Page (`/src/pages/Features.tsx`)

**Purpose:** Provide an expanded view of the application features offered by CYRA, deep-diving into AI processing, parsing, and ATS insights available.

---

### Navbar Component (`src/components/Navbar.tsx`)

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

### Language Toggle (`src/components/LanguageToggle.tsx`)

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

### Language Context (`src/lib/language-context.tsx`)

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

1. **Landing Page → Demo:**
   - Click "Watch Demo" or Demo link
   - Opens `/demo` showcasing mock data
   - Navigates internally to dummy `/demo/resume-builder`, etc. using `isDemo` props to suppress API requests

2. **Landing Page → Dashboard:**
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
- POST `/api/auth/register/` - Register new user
- POST `/api/auth/login/` - JWT login
- POST `/api/auth/logout/` - Invalidate current session

**Resume Management:**
- GET `/api/resumes/` - List user's resumes
- POST `/api/resumes/` - Create new resume
- GET `/api/resumes/{id}/` - Get specific resume
- PUT `/api/resumes/{id}/` - Update resume
- DELETE `/api/resumes/{id}/` - Delete resume
- GET `/api/resumes/{id}/export/` - Export as PDF

**Analysis:**
- POST `/api/analyze/ats/` - Analyze resume for ATS
- POST `/api/analyze/job-match/` - Match resume vs job

**User Profile:**
- GET `/api/profile/` - Get user information
- PUT `/api/profile/` - Update user information

### API Client (`src/lib/api-client.ts`)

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