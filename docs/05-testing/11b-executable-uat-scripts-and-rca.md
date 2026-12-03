# Executable UAT Test Scripts & Defect Root-Cause Analysis (RCA)

| Field | Value |
|---|---|
| Version | 1.0 |
| Last updated | 2026-12-03 |
| Scope | High-risk executable UAT scripts (Given/When/Then) + Structured 5-Whys RCA for Critical & High defects |
| Traceability | TC-01..TC-27, DEF-01..DEF-12, BR-09, NFR-02, NFR-03 |

---

## 1. Executable UAT Test Scripts (Critical Path)

### Script 1 · Answer Key Isolation & Server-Only Grading (`TC-06`, `TC-07`, `FR-06`, `NFR-02`, `ADR-0003`)
- **Precondition:** Student signed in with valid 6-digit class code (`TC-01`); browser DevTools Network tab open.
- **Given** the student opens Practice Set `g9-u03-set01` (`POST /api/quiz/start`).
- **When** the student inspects the HTTP 200 response JSON and DOM page source before clicking Confirm.
- **Then** neither `answerKey`, `correctOption`, nor `explanationVi` appears anywhere in network payload or DOM (`TC-07` PASS).
- **When** the student clicks Option B (without clicking Confirm).
- **Then** Option B highlights locally; zero grading API call fires (`TC-06` PASS).
- **When** the student clicks Confirm (`POST /api/quiz/answer`).
- **Then** server returns HTTP 200 with `{ correct, correctOption, explanationVi }`, explanation card renders in Vietnamese, and an incorrect answer automatically appears in Mistake Notebook (`TC-08` PASS).

### Script 2 · Cross-Student Material Isolation (`TC-04`, `FR-04`, `NFR-03`, `DEF-11`)
- **Precondition:** Two active students (`Learner A` and `Learner B`) exist; `Learner B` owns private file `priv-b-essay.pdf`.
- **Given** `Learner A` is signed in (`tysonics_student` cookie).
- **When** `Learner A` loads `/materials` and also manually requests `GET /api/materials/priv-b-essay.pdf`.
- **Then** `/materials` omits `priv-b-essay.pdf`, and the direct API call returns `403 ERR-ACL-001` without leaking the file title (`TC-04` PASS).

### Script 3 · Monthly Ledger Lock & Tuition Passcode Vault (`TC-17`, `FR-17`, `FR-18`, `NFR-06`)
- **Precondition:** Tutor signed in (`TC-03`); month `2026-11` has 8 `taught` lessons.
- **Given** the tutor clicks **Lock Month** on `2026-11`.
- **When** the tutor attempts to edit or delete a lesson in `2026-11` via UI or direct `POST /api/teacher/lessons`.
- **Then** UI controls are disabled and direct API call returns `409 ERR-LEDGER-001` (`TC-17` PASS).
- **When** the tutor opens the Tuition panel without entering the separate tuition passcode.
- **Then** all VND figures remain masked (`••••••`) until the second passcode is verified (`FR-18` PASS).

### Script 4 · Server-Enforced Timed Mock Exam (`TC-22`, `FR-24`)
- **Precondition:** Student starts a 15-minute mock exam (`POST /api/exam/start`).
- **Given** the student modifies their local device clock backward by 10 minutes to extend the UI timer.
- **When** the student submits answers 30 seconds past server `deadlineUtc`.
- **Then** server rejects late changes with `409 ERR-EXAM-001` and grades strictly against answers persisted before deadline (`TC-22` PASS).

### Script 5 · Unauthenticated TTS/Media Protection (`TC-27`, `FR-32`, `DEF-03`)
- **Precondition:** No session cookies present (incognito window / `curl`).
- **Given** an unauthenticated caller sends `POST /api/tts/speak` with `{ "text": "hello" }`.
- **When** the API middleware inspects cookies.
- **Then** server immediately returns `401 ERR-AUTH-004` with zero external TTS API call executed (`TC-27` PASS).

### Script 6 · Live Classroom Student Switch Isolation & Coordinate Sync (`TC-24`, `TC-25`, `DEF-10`, `DEF-11`)
- **Precondition:** Tutor is in Live Classroom with `Learner A` (draft notes typed, private file open, timer running).
- **Given** the tutor switches `studentSelector` to `Learner B`.
- **When** the Live Classroom re-initializes for `Learner B`.
- **Then** `Learner A`'s notes, submission tabs, and private material are cleared synchronously before joining `Learner B`'s HMAC channel (`TC-25` PASS).
- **When** the tutor draws an underline under Line 3 on the 904 px surface and toggles the side panel.
- **Then** the stroke lands under Line 3 on `Learner B`'s 360 px phone with zero drift (`TC-24` PASS, `DEF-07` verified).

---

## 2. Structured Root-Cause Analysis (RCA) — Critical & High Defects

| Defect ID | Severity | Symptom | Root Cause (5-Whys Summary) | Permanent Fix & Preventive Gate |
|---|---|---|---|---|
| **DEF-02** | Critical (Privacy) | Live Realtime channel name (`room-<studentId>`) could be guessed. | Initial prototype used plain student IDs for fast debugging and lacked a server-side secret derivation step. | Implemented HMAC-SHA256 channel naming via `/api/live/channel-token` (ADR-0004); added privacy audit check in CR-04. |
| **DEF-10** | Critical (Privacy) | Switching active student in Live Room kept previous student's draft notes & submission tabs. | React local state keyed draft storage only by route path rather than `(route, studentId)`. | Keyed state & localStorage drafts by `studentId`; added synchronous reset hook on `studentId` change (`TC-25`). |
| **DEF-11** | Critical (Privacy) | Another student's private file opened by default and broadcast its title. | Default material selector picked `materials[0]` from unfiltered tutor array instead of filtering by active `studentId`. | Filtered material picker strictly to `scope === 'programme' \|\| owner === activeStudentId`; added server check (`TC-04`). |
| **DEF-03** | High (Security) | `/api/tts/speak` worked without login, creating an open proxy risk. | Media helper route was created outside the authenticated `/api` middleware matcher. | Enforced mandatory session middleware on all `/api/tts/*` and media routes (`FR-32`, `TC-27`). |
| **DEF-09** | High (Data Integrity) | Closing lesson from Live Room saved wrong timezone and duplicated row on double-click. | Client sent UTC timestamp instead of UTC+7 Vietnam date, and endpoint lacked an idempotency key. | Standardized server UTC+7 date conversion and composite idempotency key `(studentId, date, startTime)` (`FR-29`). |
