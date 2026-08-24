# EduAlert — Student Academic Risk Early Warning System

## Project Overview

EduAlert is a frontend prototype of a Student Academic Risk Early Warning System. It helps
administrators and lecturers monitor student academic indicators — attendance, assessment
performance and learning activity — and identify students who may require academic support.
All data in this prototype is local demo data; there is no backend, database or external API.

## Current Implementation

### Authentication / Demo Access

- Demo authentication interface (simulated login, no real credentials store)
- Administrator and Lecturer roles (Student and Management demo roles also available)
- Role-based navigation and scoping (lecturers only see their assigned students)

### Dashboard

- Academic risk overview
- Student risk statistics (counts by risk level, cohort averages)
- Relevant monitoring information and charts

### Users

- User management page with prototype user records (name, email, role, status)

### Students

- Student register with search, course filtering, risk-level filtering and sorting
- Student detail pages at `/students/:studentId` (for example `/students/S1001`)
- Student academic indicators (attendance %, assessment average, learning activity %)
- Risk calculation breakdown using the configured Risk Rules
- Risk factors, academic activity, attendance history, assessment history, risk history
- Notifications and recommendations for the selected student

### Lecturers

- Lecturer register with lecturer information, department, assigned courses,
  student counts, average attendance and at-risk student counts

### Courses

- Course information and prototype course records

### Enrolments

- Student/course enrolment information

### Assessments

- Assessment records: assessment name, student ID, student name, course, weight, mark
- Search and course filtering
- Editing assessment marks with 0–100 validation
- Weighted assessment average recalculation on save
- Risk recalculation after assessment changes

### Risk Monitoring

- Student risk monitoring across the cohort with risk levels, risk scores and
  the relevant academic indicators

### Risk Rules

Configurable rules used by the risk engine:

Attendance:

- 90% and above = 0 points
- 80–89% = 10 points
- 70–79% = 20 points
- 60–69% = 30 points
- Below 60% = 40 points

Assessment:

- 80% and above = 0 points
- 70–79% = 10 points
- 60–69% = 20 points
- 50–59% = 30 points
- Below 50% = 40 points

Learning Activity:

- 80% and above = 0 points
- 70–79% = 5 points
- 60–69% = 10 points
- 50–59% = 15 points
- Below 50% = 20 points

Risk boundaries:

- LOW: 0–24
- MEDIUM: 25–49
- HIGH: 50–74
- CRITICAL: 75–100

Higher thresholds are evaluated first, and the total score is capped at 100.

### Reports

Institutional and cohort reporting views with risk distribution, course and
performance summaries, and CSV export generated in the browser.

### Audit Activity

An activity log of prototype actions (data updates, risk recalculations,
sign-in events) recorded during the session and persisted locally.

### Settings

Notification and interface preferences, prototype status information, and a
reset action that restores the original demo dataset in local storage.

## Risk Calculation

The academic risk score is the sum of points from the configured Attendance,
Assessment Performance and Learning Activity rules, capped at 100, and then
classified against the risk boundaries.

Example using the current prototype data:

- Attendance 68% = 30 points
- Assessment average 62% = 20 points
- Learning activity 58% = 15 points
- Total = 65/100
- Classification = HIGH

Changing an assessment mark recalculates the student's weighted assessment
average, which in turn updates their academic risk score and risk level.

## Testing Completed

Functional testing has been completed for Phases 1–7.

| Phase   | Area Tested                                    | Result |
| ------- | ---------------------------------------------- | ------ |
| Phase 1 | Initial application/navigation functionality   | PASS   |
| Phase 2 | Student/academic functionality                 | PASS   |
| Phase 3 | Risk/student detail functionality              | PASS   |
| Phase 4 | Assessment entry and risk recalculation        | PASS   |
| Phase 5 | Related functionality                          | PASS   |
| Phase 6 | Related functionality                          | PASS   |
| Phase 7 | Related functionality                          | PASS   |

## Technology

- React 19 with TypeScript
- TanStack Start and TanStack Router (file-based routing)
- TanStack Query
- Vite 7
- Tailwind CSS v4
- shadcn/ui components built on Radix UI
- lucide-react icons
- Recharts for charts
- sonner for toast notifications
- react-hook-form and zod
- Browser local storage for persistence

## Project Structure

```
public/                     Static assets (favicon, icons, manifest, robots.txt)
src/routes/                 File-based routes (dashboards, students, assessments,
                            risk monitoring, risk rules, reports, audit, settings)
src/routes/__root.tsx       Root layout, head metadata, providers
src/components/edualert/    App-specific UI (AppLayout, RiskBadge, StudentTable,
                            DashboardCard, charts)
src/components/ui/          shadcn/ui primitives
src/lib/edualert/types.ts   Domain models
src/lib/edualert/seed.ts    Prototype demo dataset
src/lib/edualert/store.tsx  Global state, local-storage persistence, auth, actions
src/lib/edualert/riskEngine.ts  Deterministic rule-based risk calculation
src/lib/edualert/derive.ts  Derived analytics helpers
src/lib/edualert/csv.ts     CSV export helper
src/styles.css              Design tokens and theme
```

## Current Status

EduAlert is currently a functional frontend prototype using prototype/local data
stored in the browser. There is no backend, database or API; backend integration
is planned for later development.
