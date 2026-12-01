# Release Plan, Change Log and Release Notes

| Field | Value |
|---|---|
| Version | 1.2 |
| Last updated | 2026-12-01 |

## 1. Release process

```mermaid
flowchart TB
    A[Ticket with acceptance criteria] --> B[Branch per change]
    B --> C[Coding agent implements]
    C --> D{Quality gate<br/>19 checks}
    D -- fail --> C
    D -- pass --> E[Push branch]
    E --> F[CI + preview deployment]
    F --> G{BA acceptance<br/>preview at 390 / 1280 px}
    G -- reject --> C
    G -- accept --> H[Fast-forward main]
    H --> I[Auto deploy to production]
    I --> J[Smoke check on production]
```

Content-only changes (questions, handouts) follow a shorter path: an auto-publisher on the maintainer's machine runs the same gate, commits and pushes. A failing gate stops publication.

## 2. Go-live checklist (release 1.0, reused for every release)

| # | Check | Owner |
|---|---|---|
| 1 | Quality gate and CI green on the release commit | BA |
| 2 | Environment variables present in production: database URL and keys, session secret, tutor passcode, tuition passcode, email credentials, cron secret, realtime public key | BA |
| 3 | Scheduled jobs registered (19:00 reminder, 22:00 check-in) | BA |
| 4 | Nightly backup ran; restore tested on a copy | BA |
| 5 | Demo account blocked without a tutor session in production | BA |
| 6 | Smoke test: student sign-in, open a handout, answer one question, tutor dashboard, calendar | BA |
| 7 | Students informed of the link and their codes (handed out individually) | Lead Tutor |
| 8 | Rollback ready: previous deployment can be promoted in one click | BA |

**Rollback:** promote the previous production deployment, then revert the commit on main through a branch. Live data is not touched by a rollback because it lives outside the deployment.

## 3. Change requests

| ID | Change | Raised | Reason | Impact | Decision |
|---|---|---|---|---|---|
| CR-01 | Add a Grade 12 learner flow (school curriculum and graduation-exam track) | 26 Nov | New student enrolled | New programme, units and materials. Programme detection by file prefix | Approved, delivered in 1.2 |
| CR-02 | Add a second Grade 9 learner on the entrance-exam track | 27 Nov | New student enrolled | New programme track, 23 topic sets of material | Approved, delivered in 1.3 |
| CR-03 | Exam preparation room for tutor and students | 25–27 Nov | Exam season | Mock-exam engine reused for the tutor's private practice | Approved, delivered in 1.1–1.3 |
| CR-04 | Security and usability fixes from the 29 Nov audit | 29 Nov | Audit findings | DEF-01 to DEF-05 | Approved, delivered in 1.4 |
| CR-05 | Live classroom version 2 | 29 Nov | Room cluttered (5–6 rows of controls before content), marks misplaced on student screens | Room rebuilt; sync protocol changed | Approved; **release candidate**, in acceptance |

## 4. Release notes

### 2.0-rc: Live classroom v2 (release candidate, not yet in production)
- One control bar instead of five to six rows: student, lesson timer, task timer with an alarm, layout (Lesson / Split / Board), "Broadcast to student" status, camera, privacy mode, full screen, end lesson.
- Annotation tools in a vertical rail with keyboard shortcuts (V, P, H, U, S, T, L, E). Tap to open, so it works on an iPad.
- Side panel with tabs: Library, Notes, Student questions, Close lesson.
- The student's phone shows the same handout with the tutor's marks on the same lines, follows the tutor's scrolling, and has zoom and a "Write" mode that sends strokes back.
- Drafts (notes, timer, open tabs, closing fields) survive a reload, per student and day.
- Fixes DEF-06 to DEF-11.
- **Known limits:** text boxes, stamps and selection highlights are not mirrored to the student. Files opened from the tutor's computer show marks only.

### 1.4 (29 Nov 2026): Security and usability
- Live channels use secret names (DEF-02); tutor camera allowed (DEF-01); text-to-speech requires sign-in and is rate-limited (DEF-03).
- Tutor header readable on phones (DEF-04); pending lessons with readable dates (DEF-05); fixed line wraps on flashcards, listening and settings.

### 1.3 (27–28 Nov 2026)
- Listening studio: 10 units for Grade 11 and 12 units for Grade 9 (gifted), with dictation (US-07).
- Parent portal by signed link (US-15). Monthly confirmation email with confirm or dispute (US-16).
- Tuition hidden behind a passcode or fingerprint (FR-18).
- Grade 9 entrance-exam track (CR-02). Student avatars.

### 1.2 (26 Nov 2026)
- Exam import from plain text (US-20); Grade 12 flow (CR-01); mailbox log with a test-send button (US-18).

### 1.1 (25 Nov 2026)
- Spaced repetition for flashcards (US-06) and the mistake notebook (US-05); real exam mode with a server clock and 10-point scale (US-19); background study music.

### 1.0 (25 Nov 2026): Go-live
- Class-code sign-in, materials library, server-graded practice, vocabulary flashcards, results by skill, homework upload, tutor passkey sign-in.
- Tutor dashboard, month calendar, evening confirmation, monthly ledger with lock, school grades.
- Evening reminder and 22:00 check-in emails. Quality gate and CI.
