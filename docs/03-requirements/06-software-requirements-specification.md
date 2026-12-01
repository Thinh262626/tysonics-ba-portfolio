# Software Requirements Specification

## For TYSONICS Learning Platform

| Version | Date | Author | Change |
|---|---|---|---|
| 1.0 | 2026-11-19 | Business Analyst | Baseline after re-plan |
| 1.1 | 2026-11-25 | Business Analyst | Go-live scope, reminders, flashcards |
| 1.2 | 2026-11-29 | Business Analyst | Exam room, parent portal, Grade 12 flow, security audit (CR-01 to CR-04) |
| 1.3 | 2026-12-01 | Business Analyst | Live classroom v2 (CR-05) |

Structure conforms to the SRS outline of ISO/IEC/IEEE 29148:2018. Quality attributes are classified per ISO/IEC 25010.

---

## 1. Introduction

### 1.1 Document purpose
Specifies the software requirements of the TYSONICS Learning Platform for the Lead Tutor (acceptance), the coding agents (implementation) and future maintainers.

### 1.2 Product scope
A web application with three areas: a student area (practice and materials), a tutor area (teaching operations) and a parent area (signed links). It also runs scheduled email automations. Business goals are in the [BRD](05-business-requirements-document.md).

### 1.3 Definitions

| Term | Meaning |
|---|---|
| Programme | A learning track: Grade 9 (gifted), Grade 9 entrance exam, Grade 11, Grade 12 |
| Unit | A chapter of a programme |
| Practice set | An ordered group of multiple-choice questions for one unit |
| Class code | 6-digit code that identifies a student at sign-in |
| Ledger | The monthly list of lessons, attendance and session count per student |
| Spaced repetition (SRS) | Review schedule that lengthens the gap after each correct recall (Leitner boxes) |
| Quality gate | One command that runs every automated content and code check |
| Surface | The fixed-width "paper" on which live annotations are drawn |

### 1.4 References
BRD v1.3 · Use cases UC-01 to UC-06 · Product backlog · ADR-0001 to ADR-0004 · Vietnam Decree 13/2023/ND-CP (personal data protection).

### 1.5 Document overview
Section 2 describes the product. Section 3 lists the requirements. Section 4 says how each one is verified.

---

## 2. Product overview

### 2.1 Product perspective

```mermaid
flowchart LR
    S[Student phone] -->|HTTPS| APP
    T[Tutor laptop / iPad] -->|HTTPS| APP
    P[Parent phone] -->|signed link| APP
    subgraph Vercel
      APP[Next.js web app<br/>pages + API routes]
      CRON[Scheduled jobs]
    end
    APP --> DB[(Supabase Postgres<br/>key-value JSON store)]
    APP <--> RT[Supabase Realtime<br/>live classroom channel]
    CRON --> APP
    APP --> MAIL[Email: Gmail SMTP / Resend]
    APP --> TTS[Text-to-speech service]
    APP --> DICT[Dictionary lookup]
    GH[GitHub: repo + CI quality gate] -->|deploy on main| Vercel
```

### 2.2 Product functions
- **Student:** sign in, materials library, practice sets, mistake notebook, flashcards, listening studio, mock exams, homework upload, results, live-lesson viewer, pronunciation and dictionary.
- **Tutor:** dashboard, calendar and lesson records, evening confirmation, monthly ledger and lock, tuition (second passcode), school grades, homework review, question bank, exam import, private exam practice, live classroom, mailbox log, roster and settings, "view as student".
- **Parent:** read-only progress portal, monthly confirmation.
- **Automations:** reminder the evening before a lesson, 22:00 progress check-in.

### 2.3 Product constraints
- Runs on free tiers (Vercel Hobby, Supabase Free). Serverless functions have no permanent local disk.
- Single maintainer. All code goes through the quality gate and CI.
- Vietnamese user interface. English learning content.

### 2.4 User characteristics

| User | Device | Skill | Frequency |
|---|---|---|---|
| Student, 14–17 years | Phone, 360–430 px | Comfortable with apps, low patience | Daily, 10–30 min |
| Lead Tutor | Laptop, iPad, phone | Domain expert, moderate IT | Daily |
| Parent | Phone | Low to moderate IT | Monthly |

### 2.5 Assumptions and dependencies
See BRD §6. Live sync depends on the realtime service being enabled with a public (anon) key.

### 2.6 Apportioning of requirements
Delivered in releases 1.0 to 1.4. Live classroom v2 (FR-26 to FR-29) is in release candidate 2.0-rc. See [release notes](../06-release/13-release-plan-and-notes.md).

---

## 3. Requirements

Priority uses MoSCoW. Each requirement is defined once, in the [register](../../traceability/requirements-register.csv).

### 3.1 External interfaces

| Interface | Direction | Purpose | Requirement |
|---|---|---|---|
| Web browser (UI) | User ↔ app | All functions, responsive from 360 px | NFR-01 |
| Supabase Postgres | App → DB | Live data as JSON documents in one key-value table | ADR-0002 |
| Supabase Realtime | App ↔ app | Broadcast channel per student for the live classroom | FR-27, ADR-0004 |
| Email (Gmail SMTP or Resend) | App → user | Reminders, reports, submission notices | FR-21, FR-22 |
| Text-to-speech | App → service → user | Pronunciation of words and sentences | FR-32 |
| Dictionary | App → service | Meaning and pronunciation of a selected word | – |
| WebAuthn (platform authenticator) | Browser ↔ app | Passwordless tutor sign-in | FR-02 |
| Scheduler (Vercel Cron) | Platform → app | Triggers reminder and check-in jobs | FR-21, FR-22 |

### 3.2 Functions

#### 3.2.1 Access and identity

| ID | Requirement | Acceptance (summary) |
|---|---|---|
| FR-01 | The system shall let a student sign in with a 6-digit class code and keep the session in a signed, HTTP-only cookie for 180 days. | Valid code opens the home. Invalid code shows a message. No student list is visible (TC-01) |
| FR-02 | The system shall let the tutor sign in with a passcode or a registered passkey (WebAuthn). | Tutor pages redirect when signed out (TC-03) |
| FR-03 | The system shall pause sign-in for 15 minutes after 10 failed student attempts or 5 failed tutor attempts from one IP within 15 minutes. | TC-02 |
| FR-32 | The system shall serve text-to-speech and music only to signed-in users and limit TTS to 300 requests per user per 10 minutes. | Signed-out request → 401 (TC-27) |

#### 3.2.2 Materials

| ID | Requirement | Acceptance |
|---|---|---|
| FR-04 | The system shall show a student only the materials of their programme, plus private files that belong to them (BRL-02, BRL-03). | Another student's file returns 404 (TC-04) |
| FR-05 | The system shall render Word files as HTML and PDF files inline in the browser. | Readable at 360 px (TC-05) |

#### 3.2.3 Practice and learning

| ID | Requirement | Acceptance |
|---|---|---|
| FR-06 | The system shall present practice questions one at a time and grade the confirmed answer on the server. | TC-06, TC-07 |
| FR-07 | The system shall show the correct option and a Vietnamese explanation after grading. | TC-06 |
| FR-08 | The system shall add wrong answers to a personal mistake notebook and remove them per BRL-07. | TC-08 |
| FR-09 | The system shall schedule vocabulary cards per BRL-06 using Vietnam-time dates. | TC-09 |
| FR-10 | The system shall provide listening tracks with studio audio, a quiz and dictation graded on the server. | TC-10 |
| FR-11 | The system shall show each student's scores and a breakdown by skill tag. | TC-11 |
| FR-24 | The system shall run timed mock exams on a server clock, auto-submit at the deadline (2-second grace) and score on a 10-point scale. | TC-22 |

#### 3.2.4 Tutor operations

| ID | Requirement | Acceptance |
|---|---|---|
| FR-12 | The system shall show, per student, recent activity, study time and weakest skills. | TC-12 |
| FR-13 | The system shall record school grades per term, exam type and skill. | TC-13 |
| FR-14 | The system shall accept homework uploads from students and list them for the tutor, with a file viewer. | TC-14 |
| FR-15 | The system shall let the tutor schedule, record, reschedule or cancel a lesson on any date of a month calendar. | TC-15 |
| FR-16 | The system shall list today's and past lessons that are still unconfirmed, with readable dates and one-tap actions. | TC-16 |
| FR-17 | The system shall total the month's sessions per student and allow the month to be locked (BRL-09). | TC-17 |
| FR-18 | The system shall hide tuition amounts until a second passcode is entered (BRL-10). | TC-17 |
| FR-23 | The system shall log every outgoing email and show the log to the tutor. | TC-21 |
| FR-25 | The system shall import an exam from plain text, number its questions 1 to N and validate it. | TC-23 |

#### 3.2.5 Parents and automations

| ID | Requirement | Acceptance |
|---|---|---|
| FR-19 | The system shall give each student a signed parent link that opens a read-only portal: attendance, practice, vocabulary progress, grades. | TC-18 |
| FR-20 | The system shall let a parent confirm or dispute a month's sessions through a signed link. | TC-19 |
| FR-21 | The system shall email a reminder the evening before each scheduled lesson (BRL-12), with a copy to the assistant if configured. | TC-20 |
| FR-22 | The system shall send a 22:00 progress check-in per student and a summary to the tutor. | TC-20 |

#### 3.2.6 Live classroom (release candidate 2.0)

| ID | Requirement | Acceptance |
|---|---|---|
| FR-26 | The system shall provide a focused teaching room: document, split or whiteboard layout; annotation tools (pen, highlighter, underline, strike, text, laser, eraser); session timer and task timer. | Manual UAT |
| FR-27 | The system shall broadcast the tutor's annotations to the student's screen so that each mark lands on the same line, regardless of either screen's size. | TC-24 |
| FR-28 | The system shall keep the session draft (notes, timer, open tabs, closing fields) per student and day across reloads, and never show it for another student. | TC-25 |
| FR-29 | The system shall close a lesson from the room using the real start time, and update rather than duplicate it on a second save. | TC-25 |

#### 3.2.7 Quality

| ID | Requirement | Acceptance |
|---|---|---|
| FR-30 | The system shall refuse to deploy unless the quality gate (currently 19 checks) passes, locally and in CI. | TC-26 |
| FR-31 | The question-bank check shall reject missing or out-of-range answer keys, malformed items and duplicates across sets. | TC-26 |

### 3.3 Quality of service

| ID | Requirement | Measure |
|---|---|---|
| NFR-01 | Usability on phones | Every student screen at 360, 390 and 768 px with no horizontal scroll and no truncated primary label |
| NFR-04 | Recoverability | Nightly backup of every live key. Restore script tested |
| NFR-05 | Cost | No paid plan required |
| NFR-06 | Data integrity | The storage layer refuses a write that would shrink a stored list or object unexpectedly (protects against a bad deploy wiping data) |
| NFR-07 | Browser security | Security headers: Permissions-Policy allows camera and microphone for the app itself only; framing limited to the same origin; nosniff; strict referrer policy |

### 3.4 Compliance

| ID | Requirement |
|---|---|
| NFR-02 | Answer keys and correct options are never sent to a student browser before grading |
| NFR-03 | A student's personal data, files and live session are reachable only by that student, their parent link and the tutor (Decree 13/2023: minimisation and confidentiality) |

### 3.5 Design and implementation constraints
- Next.js 15 (App Router) with TypeScript and Tailwind CSS, hosted on Vercel.
- Live data in Supabase as JSON documents (ADR-0002). Content (questions, handouts) versioned in Git.
- Code changes are made on branches by AI coding agents and accepted by the BA. Merge only after the gate and CI pass.

---

## 4. Verification

| Method | Applies to | Where |
|---|---|---|
| Automated check (quality gate, 19 steps) | FR-03, FR-06, FR-08, FR-09, FR-10, FR-24, FR-25, FR-30, FR-31, NFR-06 | `tools/check-all` in the product repo; runs in CI |
| UAT test case | All Must and Should FRs | [UAT test cases](../05-testing/11-uat-plan-and-test-cases.md) |
| Responsive audit (headless browser at 360/390/768/1280 px) | NFR-01 | Audit script, results in the defect log |
| Security review | FR-01–FR-03, FR-32, NFR-02, NFR-03, NFR-07 | Audit of 29 Nov 2026 (CR-04) |

Traceability: [RTM](../05-testing/12-requirements-traceability-matrix.md).
