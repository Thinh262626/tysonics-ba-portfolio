# REST API Contract Specification

| Field | Value |
|---|---|
| Version | 1.0 |
| Last updated | 2026-12-03 |
| Base path | `/api/*` (Next.js App Router API routes on Vercel) |
| Auth mechanisms | HMAC-signed `HttpOnly` session cookies (`tysonics_student`, `tysonics_tutor`), WebAuthn Passkey, HMAC URL token (Parent) |

---

## 1. Global API Conventions

- **Content-Type:** `application/json; charset=utf-8` (except file upload `multipart/form-data` and audio/TTS streams).
- **Standard Error Envelope:**
  ```json
  {
    "error": {
      "code": "ERR-LEDGER-001",
      "message": "This month is locked and read-only.",
      "requestId": "req_9f2a1c"
    }
  }
  ```
- **Security Headers (NFR-07):** `X-Frame-Options: SAMEORIGIN`, `Content-Security-Policy: frame-ancestors 'self'`, `Permissions-Policy: camera=(self), microphone=(self)`.
- **Rate Limiting (FR-03):** Auth endpoints enforce IP-based sliding window throttling, returning HTTP `429 Too Many Requests` with `Retry-After` header.

---

## 2. Core Endpoint Contracts

### 2.1 Authentication & Session

#### `POST /api/auth/student` (FR-01, FR-03, TC-01, TC-02)
- **Auth:** Public (IP-throttled)
- **Request:**
  ```json
  { "classCode": "123456" }
  ```
- **Response `200 OK`:** Sets `HttpOnly; Secure; SameSite=Lax` cookie `tysonics_student`.
  ```json
  { "student": { "nickname": "Learner A", "grade": "G9", "programCode": "G9-ENTRANCE" } }
  ```
- **Errors:** `400 ERR-AUTH-001`, `401 ERR-AUTH-002`, `429 ERR-AUTH-003`.

#### `POST /api/auth/tutor` (FR-02, FR-03, TC-03)
- **Auth:** Public (IP-throttled; accepts passcode or WebAuthn assertion)
- **Response `200 OK`:** Sets `HttpOnly; Secure; SameSite=Strict` cookie `tysonics_tutor`.
- **Errors:** `401 ERR-AUTH-002`, `429 ERR-AUTH-003`.

---

### 2.2 Materials, Media & TTS

#### `GET /api/materials` (FR-04, FR-05, NFR-03, TC-04)
- **Auth:** `tysonics_student` or `tysonics_tutor`
- **Behavior:** Server filters materials strictly by `(audience == 'student') AND (programCode == session.programCode) AND (owner == null OR owner == session.studentId)`.
- **Response `200 OK`:**
  ```json
  {
    "items": [
      { "id": "u03-grammar-pdf", "title": "Unit 3 · Reported Speech", "type": "pdf", "scope": "programme" }
    ]
  }
  ```
- **Errors:** `401 ERR-AUTH-004`, `403 ERR-ACL-001`.

#### `POST /api/tts/speak` (FR-32, DEF-03, TC-27)
- **Auth:** **Mandatory** `tysonics_student` or `tysonics_tutor` (closes open-proxy defect DEF-03).
- **Request:** `{ "text": "pronunciation", "lang": "en-US" }`
- **Response `200 OK`:** `audio/mpeg` stream.
- **Errors:** `401 ERR-AUTH-004` when signed out.

---

### 2.3 Practice Engine & Server-Side Grading

#### `POST /api/quiz/start` (FR-06, NFR-02, ADR-0003, TC-07)
- **Auth:** `tysonics_student`
- **Request:** `{ "setId": "g9-u03-set01" }`
- **Response `200 OK`:** Returns **public question shape only** (`answerKey` and `explanationVi` omitted).
  ```json
  {
    "attemptId": "att_7c12a",
    "questions": [
      { "index": 0, "stem": "She said she ___ busy.", "options": ["is", "was", "were", "be"], "skill": "grammar" }
    ]
  }
  ```

#### `POST /api/quiz/answer` (FR-06, FR-07, FR-08, TC-06, TC-08)
- **Auth:** `tysonics_student`
- **Request:**
  ```json
  { "attemptId": "att_7c12a", "questionIndex": 0, "chosenOption": 1 }
  ```
- **Response `200 OK`:**
  ```json
  {
    "correct": true,
    "correctOption": 1,
    "explanationVi": "Lùi thì trong câu tường thuật: am/is → was.",
    "addedToMistakeNotebook": false
  }
  ```
- **Errors:** `401 ERR-AUTH-004`, `409 ERR-QUIZ-001`.

---

### 2.4 Timed Mock Exams

#### `POST /api/exam/start` & `POST /api/exam/submit` (FR-24, TC-22)
- **Auth:** `tysonics_student`
- **`start` Response `200 OK`:** `{ "examAttemptId": "ex_99", "serverNowUtc": "...", "deadlineUtc": "...", "questions": [...] }`
- **`submit` Request:** `{ "examAttemptId": "ex_99", "answers": { "0": 2, "1": 0 } }`
- **`submit` Response `200 OK`:** `{ "score10": 8.5, "correct": 34, "total": 40, "perSkill": { ... } }`
- **Errors:** `409 ERR-EXAM-001` if submitted past `deadlineUtc + 5s`.

---

### 2.5 Tutor Ledger, Lock & Tuition Vault

#### `POST /api/teacher/lessons` (FR-15, FR-16, FR-29, DEF-09, TC-15)
- **Auth:** `tysonics_tutor`
- **Request:**
  ```json
  {
    "studentId": "stu_01",
    "date": "2026-12-03",
    "startTime": "19:00",
    "endTime": "20:30",
    "status": "taught",
    "topic": "Unit 4 Listening & Dictation",
    "homeworkSummary": "Complete Practice Set 4B",
    "isOnline": true
  }
  ```
- **Idempotency:** Composite key `(studentId, date, startTime)` prevents duplicate ledger rows when closing from Live Classroom (FR-29, DEF-09).
- **Errors:** `401 ERR-AUTH-004`, `409 ERR-LEDGER-001` (month locked), `409 ERR-LEDGER-002` (duplicate), `500 ERR-STORAGE-001`.

#### `POST /api/teacher/ledger/lock` (FR-17, TC-17)
- **Auth:** `tysonics_tutor`
- **Request:** `{ "yearMonth": "2026-11" }`
- **Response `200 OK`:** `{ "yearMonth": "2026-11", "locked": true, "lockedAt": "2026-12-01T15:00:00Z" }`

#### `POST /api/teacher/tuition/unlock` (FR-18, TC-17)
- **Auth:** `tysonics_tutor` + separate tuition passcode
- **Request:** `{ "tuitionPasscode": "******", "yearMonth": "2026-11" }`
- **Response `200 OK`:** Returns computed tuition totals per student for the requested month.

---

### 2.6 Parent Signed-Link Portal & Confirmation

#### `GET /api/parent/report?token=<HMAC>` (FR-19, NFR-03, TC-18)
- **Auth:** Stateless HMAC-SHA256 token encoding `{ studentId, yearMonth, exp }`
- **Response `200 OK`:** Read-only progress, school grades, and lesson list for **one student only**.
- **Errors:** `403 ERR-ACL-002`.

#### `POST /api/parent/confirm` (FR-20, TC-19)
- **Auth:** Same HMAC token
- **Request:** `{ "token": "<HMAC>", "status": "confirmed", "parentNote": "" }` (or `"status": "disputed"`)
- **Response `200 OK`:** `{ "yearMonth": "2026-11", "status": "confirmed", "respondedAt": "..." }`

---

### 2.7 Live Classroom & Automated Cron Jobs

#### `POST /api/live/channel-token` (FR-26, FR-27, ADR-0004, DEF-02)
- **Auth:** `tysonics_student` or `tysonics_tutor`
- **Response `200 OK`:** `{ "channel": "hmac_v1_8a9f...c42e" }` — derived server-side via `HMAC-SHA256(SERVER_SECRET, studentId)` so channel names cannot be guessed from student IDs (DEF-02).

#### `GET /api/cron/reminders` & `GET /api/cron/checkin` (FR-21, FR-22, FR-23, TC-20, TC-21)
- **Auth:** Vercel Cron Secret header (`Authorization: Bearer <CRON_SECRET>`)
- **Schedule:** 19:00 UTC+7 (lesson eve reminder) and 22:00 UTC+7 (daily progress check-in). Logs every email attempt to `mail_log:<YYYY-MM>`.
