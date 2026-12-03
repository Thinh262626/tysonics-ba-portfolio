# RBAC Permission Matrix & Minor Data Privacy Controls

| Field | Value |
|---|---|
| Version | 1.0 |
| Last updated | 2026-12-03 |
| Primary Drivers | BR-09 (Protect minors' personal data and answer keys), NFR-02, NFR-03, NFR-07 |
| Security Audit Reference | CR-04 (29 Nov 2026 security audit) · Closed critical defects: DEF-02, DEF-03, DEF-10, DEF-11 |

---

## 1. Role-Based Access Control (RBAC) Matrix

Legend: **C** = Create · **R** = Read · **U** = Update · **D** = Delete · **Own** = Scoped strictly to authenticated student · **—** = Denied (`401`/`403`)

| Resource / Capability | Unauthenticated | Student (`tysonics_student`) | Parent (Signed HMAC Link) | Lead Tutor (`tysonics_tutor`) | Vercel Cron (`CRON_SECRET`) | Trace |
|---|---|---|---|---|---|---|
| Sign-In Endpoints | C (IP-throttled) | — | — | — | — | FR-01, FR-02, FR-03 |
| Shared Programme Materials | — | R (Own programme) | — | C, R, U, D | — | FR-04, FR-05 |
| Student Private Materials | — | R (Own only) | — | C, R, U, D | — | FR-04, NFR-03, DEF-11 |
| Practice Question Bank (Answer Keys) | — | — (Server-only) | — | C, R, U, D | — | NFR-02, ADR-0003, TC-07 |
| Practice Attempts & Mistake Notebook | — | C, R (Own) | R (Summary, Own child) | R (All) | R (22:00 check-in) | FR-06, FR-08, FR-12 |
| Flashcards & Listening Dictation | — | C, R, U (Own) | — | R (All) | — | FR-09, FR-10 |
| Timed Mock Exams | — | C, R (Own) | R (Scores, Own child) | C, R, U (Import) | — | FR-24, FR-25 |
| Homework Submissions | — | C, R (Own) | — | R, U (Review) | — | FR-14, TC-14 |
| School Grades | — | R (Own) | R (Own child) | C, R, U, D | — | FR-13, TC-13 |
| Lesson Calendar & Evening Confirm | — | R (Own schedule) | R (Own child, month) | C, R, U, D (Open months) | R (19:00 reminder) | FR-15, FR-16 |
| Monthly Ledger Lock | — | — | — | C, R (Lock irreversible via UI) | — | FR-17, TC-17 |
| Tuition VND Figures | — | — | — | R (Requires 2nd passcode) | — | FR-18, TC-17 |
| Parent Monthly Confirmation | — | — | C, R (Confirm/Dispute) | R (All) | — | FR-19, FR-20, TC-19 |
| Mail Log | — | — | — | R | C (Append log) | FR-23, TC-21 |
| TTS & Media Streams | — (`401`) | R | — | R | — | FR-32, DEF-03, TC-27 |
| Live Classroom Broadcast | — | R + Blue Pen (Own HMAC channel) | — | C, R, U (Tutor controls) | — | FR-26, FR-27, ADR-0004 |

---

## 2. Minor Data Privacy Safeguards (BR-09, NFR-03)

Because active learners are school-age minors, privacy is treated as a **release-blocking gate** (Priority 1 quality goal):

| Safeguard Area | Concrete Control Implemented | Verification / Defect Closed |
|---|---|---|
| **Zero Account Enumeration** | Student login uses a 6-digit class code with no username list, no "forgot password" email probe, and uniform error messaging (`ERR-AUTH-002`). | FR-01, FR-03, TC-02 |
| **Strict Tenant Isolation** | Every student read (`materials`, `attempts`, `submissions`, `grades`, `flashcards`) derives `studentId` exclusively from the server-verified signed cookie — never from client query parameters. | FR-04, NFR-03, TC-04 |
| **Zero Cross-Student State Leakage** | Switching active students in Tutor Live Classroom synchronously resets draft notes, submission tabs, and selected document state before subscribing to the new channel. | DEF-10, DEF-11, TC-25 |
| **Unguessable Live Channels** | Supabase Realtime channel names are computed server-side via `HMAC-SHA256(SERVER_SECRET, studentId)` rather than predictable `room-<studentId>` strings. | ADR-0004, DEF-02 |
| **Scoped Parent Access** | Parents never hold a reusable password; they receive a time-bounded HMAC link scoped to a single `(studentId, yearMonth)` with read-only progress and confirm/dispute action only. | FR-19, FR-20, TC-18 |
| **Media & TTS Auth Wall** | `/api/tts/speak` and audio routes require a valid session cookie, blocking unauthenticated third-party proxy abuse. | FR-32, DEF-03, TC-27 |
| **Browser Security Headers** | `Permissions-Policy: camera=(self), microphone=(self)` and `X-Frame-Options: SAMEORIGIN` restrict media capture and clickjacking to the app origin. | NFR-07, DEF-01 |
| **Repository Privacy Gate** | `tools/privacy-check.sh` runs before commits to block real student names, class codes, personal emails, or private URLs from entering Git history. | BR-09, BR-10 |
