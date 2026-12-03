# Screen Functional Specification (FSD) & Error Matrix

| Field | Value |
|---|---|
| Version | 1.0 |
| Last updated | 2026-12-03 |
| Parent references | `docs/03-requirements/06-software-requirements-specification.md`, `docs/04-design/09b-wireframes-and-screen-flow.md` |
| Scope | Core Student, Tutor, Parent, and Live Classroom screens (mobile-first at 360 px per NFR-01) |

---

## 1. Screen Inventory & Traceability

| Screen ID | Screen Name | Actor | Layout Target | Requirements |
|---|---|---|---|---|
| SCR-01 | Class-Code Sign-In | Student | Mobile 360 px / Desktop | FR-01, FR-03, NFR-01, NFR-03 |
| SCR-02 | Student Home & Materials Viewer | Student | Mobile 360 px | FR-04, FR-05, FR-32, NFR-01, NFR-03 |
| SCR-03 | Practice Session & Explanation | Student | Mobile 360 px | FR-06, FR-07, FR-08, NFR-02 |
| SCR-04 | Timed Mock Exam Room | Student | Mobile 360 px / Desktop | FR-24, NFR-02 |
| SCR-05 | Tutor Sign-In (Passcode / Passkey) | Lead Tutor | Desktop / Tablet | FR-02, FR-03, NFR-07 |
| SCR-06 | Tutor Dashboard & Student Analytics | Lead Tutor | Desktop / Mobile | FR-11, FR-12, FR-13, FR-14 |
| SCR-07 | Month Calendar & Evening Confirmation | Lead Tutor | Desktop / Mobile | FR-15, FR-16, FR-29 |
| SCR-08 | Monthly Ledger & Tuition Vault | Lead Tutor | Desktop | FR-17, FR-18, NFR-06 |
| SCR-09 | Parent Progress & Confirmation Portal | Parent | Mobile 360 px | FR-19, FR-20, NFR-03 |
| SCR-10 | Live Classroom & Shared Board | Lead Tutor / Student | Desktop + Mobile 360 px | FR-26, FR-27, FR-28, FR-29, NFR-07 |

---

## 2. Field-Level Functional Specifications

### 2.1 SCR-01 · Student Class-Code Sign-In (FR-01, FR-03)

| Field / Control | Type | Mandatory | Validation Rule | Behavior / Event |
|---|---|---|---|---|
| `classCode` | Numeric input (`inputmode="numeric"`, `maxlength=6`) | Yes | Regex `^\d{6}$`; trimmed; no account list or autocomplete hints | Submitting calls `POST /api/auth/student`. On HTTP 200, sets `HttpOnly; Secure; SameSite=Lax` signed session cookie and redirects to SCR-02. |
| `submitBtn` | Primary button | — | Disabled while `classCode.length !== 6` or request in flight | Shows spinner; never reveals whether a code belongs to an inactive vs non-existent student (NFR-03). |
| Rate-Limit Banner | Alert region (`role="alert"`) | Conditional | Shown on HTTP 429 after repeated failed attempts per IP (FR-03) | Displays countdown retry window; disables `submitBtn` until window expires. |

### 2.2 SCR-03 · Practice Session & Server-Graded Explanation (FR-06, FR-07, FR-08, NFR-02)

| Field / Control | Type | Mandatory | Validation Rule | Behavior / Event |
|---|---|---|---|---|
| `questionStem` | Read-only rich text | Yes | Rendered from server public payload (answer key stripped per ADR-0003) | One question displayed per viewport; zero horizontal scroll at 360 px (NFR-01). |
| `optionRadio[A..D]` | Radio group | Yes | Exactly one option selectable before confirmation | Selecting highlights option locally; **does not grade** until confirmation click (FR-06, TC-06). |
| `confirmAnswerBtn` | Primary button | — | Disabled until an option is selected; locked after click | Calls `POST /api/quiz/answer`. Server returns `{ correct, correctOption, explanationVi }`. |
| `explanationPanel` | Collapsible card | Conditional | Displayed immediately after HTTP 200 | Shows green/red verdict, correct option, and Vietnamese explanation (FR-07). If incorrect, server appends item to student's Mistake Notebook (FR-08, TC-08). |
| `nextQuestionBtn` | Primary button | — | Enabled only after current question is graded | Advances index or transitions to Results & Skill Breakdown (FR-11, TC-11). |

### 2.3 SCR-04 · Timed Mock Exam Room (FR-24, TC-22)

| Field / Control | Type | Mandatory | Validation Rule | Behavior / Event |
|---|---|---|---|---|
| `serverCountdown` | Read-only timer | Yes | Derived from `serverDeadlineUtc - serverNowUtc` | Client ticks visually, but server rejects submissions past `serverDeadlineUtc + 5s` grace window (FR-24, TC-22). |
| `answerSheet` | Multi-question navigator | Yes | Allows jumping between Q1..QN before submit | Autosaves draft selections locally; final grading occurs on server on 10-point scale. |
| `submitExamBtn` | Primary button + Confirm dialog | — | Shows unanswered count warning if `< N` answered | Calls `POST /api/exam/submit`; returns 10-point score, per-skill breakdown, and explanations. |

### 2.4 SCR-08 · Monthly Ledger & Tuition Vault (FR-17, FR-18, NFR-06)

| Field / Control | Type | Mandatory | Validation Rule | Behavior / Event |
|---|---|---|---|---|
| `yearMonth` | Month picker (`YYYY-MM`) | Yes | Vietnam time UTC+7 | Loads all `taught` and `cancelled` lessons for selected month. |
| `lockMonthBtn` | Destructive-confirm button | — | Enabled only when month status is `open` and no `planned` lessons remain unresolved | Calls `POST /api/teacher/ledger/lock`. Sets `MONTH_LOCK`; disables all edit/delete controls for that month (FR-17, TC-17). |
| `tuitionPasscodeInput` | Masked input | Conditional | Separate passcode from tutor login (FR-18) | Tuition VND totals remain masked (`••••••`) until verified; auto-masks again on tab blur or 15 min idle. |
| `generateParentLinkBtn` | Action button | — | Available after month review | Generates HMAC-signed read-only URL scoped to `(studentId, yearMonth)` for SCR-09 (FR-19, FR-20). |

### 2.5 SCR-10 · Live Classroom & Shared Board (FR-26, FR-27, FR-28, FR-29)

| Field / Control | Type | Mandatory | Validation Rule | Behavior / Event |
|---|---|---|---|---|
| `studentSelector` | Dropdown (Tutor only) | Yes | Must belong to active roster | Switching student **must clear** previous student's draft notes, submission tabs, and private material selection (DEF-10, DEF-11, TC-25). |
| `materialPicker` | Filtered list | Yes | Shows only shared programme handouts + selected student's private files | Never defaults to another student's private file (DEF-11). |
| `annotationCanvas` | 904 px logical coordinate surface | — | Normalized `(x, y)` coordinates broadcast over HMAC secret channel (ADR-0004) | Scales cleanly to 360 px phone viewport without coordinate drift when side panel toggles (DEF-06, DEF-07, TC-24). |
| `closeLessonBtn` | Primary button | — | Requires active session; idempotent key `(studentId, date, startTime)` | Closes live room and writes exactly one `taught` lesson into ledger (FR-29, DEF-09). |

---

## 3. Master Error & Validation Matrix

| Error Code | HTTP | Trigger Condition | User-Facing Message (EN / VI) | System Action & Recovery | Trace |
|---|---|---|---|---|---|
| `ERR-AUTH-001` | 400 | Class code not 6 digits | "Enter a 6-digit class code." / "Nhập đủ 6 chữ số mã lớp." | Highlight input; focus field. | FR-01 |
| `ERR-AUTH-002` | 401 | Unknown class code or wrong tutor passcode | "Invalid credentials. Please try again." / "Mã đăng nhập không đúng." | Increment IP failure counter; generic message prevents enumeration. | FR-01, FR-02, NFR-03 |
| `ERR-AUTH-003` | 429 | IP exceeds failed sign-in threshold | "Too many attempts. Try again in X minutes." / "Thử quá nhiều lần. Vui lòng chờ X phút." | Block IP for cooldown window; log attempt. | FR-03, TC-02 |
| `ERR-AUTH-004` | 401 | Missing/expired session cookie on protected route or media/TTS | Redirect to SCR-01/SCR-05 or JSON 401 | Deny stream/audio; prevent open TTS proxy abuse. | FR-32, DEF-03, TC-27 |
| `ERR-ACL-001` | 403 | Student requests another student's private file or data | "Access denied." / "Bạn không có quyền xem tài liệu này." | Log security warning; return 403 without leaking file title. | FR-04, NFR-03, TC-04, DEF-11 |
| `ERR-ACL-002` | 403 | Parent signed link tampered or expired | "This link is invalid or has expired." / "Liên kết không hợp lệ hoặc đã hết hạn." | Reject HMAC verification; tutor must re-issue link. | FR-19, FR-20, TC-18 |
| `ERR-QUIZ-001` | 409 | Question already graded in current attempt | "This question was already submitted." / "Câu này đã được chấm điểm." | Return existing graded result idempotently. | FR-06 |
| `ERR-EXAM-001` | 409 | Exam submitted after server deadline | "Time is up. Exam auto-submitted." / "Hết giờ làm bài. Hệ thống đã chốt điểm." | Grade answers saved up to deadline; lock attempt. | FR-24, TC-22 |
| `ERR-LEDGER-001` | 409 | Edit/delete lesson in a locked month | "This month is locked and read-only." / "Tháng này đã khóa sổ, không thể chỉnh sửa." | Block mutation; display lock timestamp. | FR-17, TC-17 |
| `ERR-LEDGER-002` | 409 | Duplicate lesson close from live classroom | "Lesson already recorded in ledger." / "Buổi học này đã được ghi vào sổ." | Return existing lesson ID; prevent duplicate row. | FR-29, DEF-09 |
| `ERR-STORAGE-001` | 500 | Guarded KV write detects unexpected payload shrinkage | "Save blocked to protect existing data." / "Đã chặn lưu để bảo vệ dữ liệu hiện có." | Abort write; alert tutor; preserve prior KV state. | NFR-06 |
| `ERR-MEDIA-001` | 403 | Browser camera/mic blocked by policy header | "Camera permission required." / "Cần cấp quyền camera/micro." | Enforce `Permissions-Policy: camera=(self), microphone=(self)`. | NFR-07, DEF-01 |
