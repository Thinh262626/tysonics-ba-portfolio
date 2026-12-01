# Solution Architecture and Data Model

| Field | Value |
|---|---|
| Version | 1.1 |
| Last updated | 2026-12-01 |
| Notation | C4 model (context, container), UML sequence diagrams, entity-relationship diagram |

## 1. Goals and quality priorities

| Priority | Quality goal | Scenario |
|---|---|---|
| 1 | Privacy and security | A student can never read another student's data, an answer key or a live session |
| 2 | Usability on phones | Every student task can be done one-handed at 360 px |
| 3 | Maintainability | One person can ship a change safely with AI agents in under an hour |
| 4 | Cost | Zero monthly running cost |

## 2. Context (C4 level 1)

```mermaid
flowchart TB
    Student([Student])
    Tutor([Lead Tutor])
    Parent([Parent])
    System[TYSONICS Learning Platform]
    Email[(Email provider)]
    TTS[(Text-to-speech)]
    Dict[(Dictionary)]
    Student -->|practise, read, watch live| System
    Tutor -->|teach, record, report| System
    Parent -->|signed link: view, confirm| System
    System -->|reminders, reports| Email
    System --> TTS
    System --> Dict
    Email --> Student
    Email --> Parent
```

## 3. Containers (C4 level 2)

```mermaid
flowchart LR
    subgraph Browser
      SUI[Student UI<br/>React client components]
      TUI[Tutor UI]
      PUI[Parent UI]
    end
    subgraph Vercel
      SSR[Next.js server components<br/>and API routes]
      CRON[Vercel Cron<br/>19:00 reminder · 22:00 check-in]
      FILES[Bundled content<br/>questions, handouts, audio]
    end
    subgraph Supabase
      KV[(Postgres table app_kv<br/>JSON per key)]
      RT{{Realtime broadcast}}
    end
    GIT[GitHub repo + CI quality gate]
    SUI & TUI & PUI -->|HTTPS, signed cookies| SSR
    SSR --> FILES
    SSR -->|service key, server only| KV
    TUI <-->|secret channel| RT
    SUI <-->|secret channel| RT
    CRON --> SSR
    GIT -->|deploy main| Vercel
```

**Split of data by type** (see the delivery process in [ADR-0002](adr/0002-json-documents-in-one-key-value-table.md)):

| Kind | Examples | Where it lives | How it changes |
|---|---|---|---|
| Code | Pages, API routes, checks | Git | Branch → gate → CI → main → auto deploy |
| Content | 8,503 questions in 183 sets, 264 student handouts, 230 tutor documents, listening scripts | Git (bundled at build) | Edit → gate → auto commit → deploy |
| Live data | Attempts, lessons, grades, submissions, flashcard progress | Supabase `app_kv` | Written by the app only. Backed up nightly |

## 4. Solution strategy

| Need | Approach | Decision |
|---|---|---|
| Real files, real database, real URL | Hosted Next.js app instead of sandboxed pages | ADR-0001 |
| One maintainer, free tier, evolving schema | JSON documents in one key-value table with guarded writes | ADR-0002 |
| Protect answer keys | All grading on the server; public question shape has no key | ADR-0003 |
| Private live classroom without accounts on the realtime service | HMAC-derived secret channel per student | ADR-0004 |
| Prevent bad content | One quality-gate command used locally, by the auto-publisher and in CI | FR-30 |

## 5. Building blocks (main modules)

| Module | Responsibility | Key requirements |
|---|---|---|
| Session (student) | Class-code sign-in, signed cookie, demo-account guard | FR-01, FR-03 |
| Tutor session | Passcode and passkey sign-in | FR-02 |
| Roster | Students, programmes, class codes | FR-01, FR-04 |
| Materials and classification | Decides audience (student or tutor) and owner from the file name | FR-04, FR-05 |
| Practice engine | Starts attempts, sends public questions, grades answers | FR-06, FR-07, FR-11 |
| Spaced repetition | Leitner boxes for cards and mistakes | FR-08, FR-09 |
| Exam engine | Server clock, deadline, 10-point scale, text import | FR-24, FR-25 |
| Listening | Tracks, quiz, dictation grading | FR-10 |
| Teacher store | Lessons, month locks, tuition | FR-15 to FR-18 |
| Monthly confirmation | Signed tokens, confirm or dispute | FR-20 |
| Parent report | Read-only portal by signed token | FR-19 |
| Mailer and mail log | Gmail SMTP or Resend; every send logged | FR-21 to FR-23 |
| Live sync | Channel join, full frame, view-only and stroke-add events, payload cap | FR-26 to FR-29 |
| KV store | Read fresh, refuse shrinking writes, raise if unavailable | NFR-06 |

## 6. Runtime view: grading one answer

```mermaid
sequenceDiagram
    participant S as Student browser
    participant A as API /quiz/answer
    participant K as KV store
    S->>A: attemptId, question index, chosen option
    A->>A: verify session cookie
    A->>K: read attempt (fresh)
    A->>A: compare with answer key held on server
    A->>K: write attempt with result
    A-->>S: correct?, right option, explanation
```

## 7. Runtime view: live annotation

```mermaid
sequenceDiagram
    participant T as Tutor room
    participant R as Realtime channel (secret name)
    participant P as Student phone
    P->>R: request-frame
    R->>T: request-frame
    T->>R: sync-frame (surface 904 px wide, material id, strokes)
    R->>P: sync-frame
    P->>P: render same handout at 904 px, scale to screen
    T->>R: stroke-add (one stroke)
    R->>P: stroke-add
    T->>R: view (scroll position only)
    P->>R: student-stroke (blue pen)
    R->>T: student-stroke → drawn on the tutor board
```

## 8. Cross-cutting concepts

- **Security:** HMAC-signed cookies and tokens; IP throttling; server-only database key; security headers; demo account only with a tutor session.
- **Privacy:** minimum data (name, nickname, grade, optional email); per-student filters on every read; parent links are read-only; nothing personal is sent in URLs except signed tokens.
- **Time:** all dates in Vietnam time (UTC+7) as `YYYY-MM-DD`.
- **Resilience:** nightly backup and a restore script; guarded writes; text-to-speech falls back to the browser's voice.

## 9. Logical data model

```mermaid
erDiagram
    STUDENT ||--o{ ATTEMPT : makes
    STUDENT ||--o{ SUBMISSION : uploads
    STUDENT ||--o{ CARD_PROGRESS : reviews
    STUDENT ||--o{ MISTAKE : collects
    STUDENT ||--o{ SCHOOL_GRADE : has
    STUDENT ||--o{ EXAM_ATTEMPT : sits
    STUDENT }o--|| PROGRAMME : follows
    PROGRAMME ||--o{ UNIT : contains
    UNIT ||--o{ PRACTICE_SET : has
    PRACTICE_SET ||--o{ QUESTION : contains
    UNIT ||--o{ MATERIAL : has
    LESSON }o--o{ STUDENT : "attendance"
    MONTH_LOCK ||--o{ LESSON : freezes
    STUDENT ||--o{ MONTHLY_CONFIRMATION : receives
    STUDENT {
      string id
      string name
      string nickname
      string grade
      string programCode
      string accessCode "6 digits, secret"
      string email "optional"
    }
    LESSON {
      string id
      date date
      time startTime
      time endTime
      string topic
      string homeworkSummary
      enum status "planned | taught | cancelled"
      bool isOnline
      string[] boardImages
    }
    ATTEMPT {
      string id
      string setId
      int correct
      int total
      int seconds
      json perSkill
    }
    CARD_PROGRESS {
      string cardKey "unit::word"
      int box "1..6"
      date due
      int lapses
    }
    MONTHLY_CONFIRMATION {
      string yearMonth
      enum status "pending | confirmed | disputed"
    }
```

### Data dictionary (excerpt)

| Entity.field | Type | Rule | Personal data? |
|---|---|---|---|
| STUDENT.accessCode | string(6) | Digits only, unique, never displayed to students | Credential |
| STUDENT.email | string | Optional; used for reminders and reports | Yes |
| LESSON.status | enum | planned → taught / cancelled; locked months read-only | No |
| CARD_PROGRESS.box | int 1–6 | Gap of 1, 2, 4, 8, 16, 32 days | No |
| MATERIAL.audience | enum | Derived from the file name; answer keys are always tutor-only | No |
| MATERIAL.owner | student id or none | Derived from the file name; private files visible to the owner only | Indirect |
| ATTEMPT.perSkill | JSON | Per skill tag: correct / total | No |

## 10. Risks and technical debt

| Item | Impact | Plan |
|---|---|---|
| Disabled GitHub scheduled workflows kept in the repo | Confusing | Remove or document (backlog) |
| Some attempt and mail-log documents grow without limit | Slower reads over time | Archive by month (backlog) |
| Tutor question-bank editor writes to the file system, which is not persistent on serverless | Edits made in production are lost | Move to a branch-and-commit flow (backlog) |
| Realtime needs the public anon key in production | Live sync off if it is missing | Release checklist item |
