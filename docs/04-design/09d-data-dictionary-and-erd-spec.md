# Data Dictionary & Key-Value Storage Specification

| Field | Value |
|---|---|
| Version | 1.0 |
| Last updated | 2026-12-03 |
| Storage engine | Supabase PostgreSQL (`app_kv` key-value JSONB table per ADR-0002) + Git-bundled static content |
| Backup & Integrity | Nightly automated backup (NFR-04) + Guarded shrinking-write protection (NFR-06) |

---

## 1. Physical Storage Architecture (`app_kv`)

Per ADR-0002 and BR-11 (zero-cost free-tier maintainability), all live operational records are persisted as structured JSON documents in a single PostgreSQL table `app_kv`:

| Column | PostgreSQL Type | Constraints | Description |
|---|---|---|---|
| `key` | `TEXT` | `PRIMARY KEY` | Namespaced document key (e.g., `roster:students`, `attempts:<studentId>`, `ledger:2026-11`) |
| `value` | `JSONB` | `NOT NULL` | Validated JSON document payload |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | Server-side UTC timestamp of last accepted write |
| `version` | `INTEGER` | `NOT NULL DEFAULT 1` | Monotonic write counter used for optimistic integrity checks |

### Guarded-Write Invariant (NFR-06)
Before any `UPSERT` to `app_kv`:
1. Read current document `oldVal` fresh from Supabase (no stale cache).
2. For collection keys (`attempts:*`, `lessons:*`, `grades:*`, `mail_log:*`), compute `newCount` vs `oldCount`.
3. If `oldCount >= 5` and `newCount < oldCount * 0.8` without an explicit `allowShrink: true` admin flag, **reject write with `ERR-STORAGE-001`** and leave `oldVal` untouched.

---

## 2. Complete Logical Data Dictionary

### 2.1 `STUDENT` (Key: `roster:students`)

| Attribute | Type | Mandatory | Validation / Domain | PII Level | Trace |
|---|---|---|---|---|---|
| `id` | `string` | Yes | Unique immutable slug (never exposed in public URLs) | Indirect | FR-01, NFR-03 |
| `name` | `string(1..80)` | Yes | Full display name (tutor/parent views only) | High (Minor) | BR-09, NFR-03 |
| `nickname` | `string(1..40)` | Yes | Short label used inside student's own session | Medium (Minor) | NFR-03 |
| `grade` | `enum` | Yes | `G6 \| G7 \| G8 \| G9 \| G10 \| G11 \| G12` | Low | CR-01, CR-02 |
| `programCode` | `string` | Yes | Links to `PROGRAMME.code` (controls material visibility) | None | FR-04 |
| `accessCode` | `string(6)` | Yes | `^\d{6}$`, unique across active students, hashed/secret server-side | Credential | FR-01, NFR-03 |
| `email` | `string` | No | RFC 5322 email; used only for 19:00 / 22:00 reminders | High (Minor/Parent) | FR-21, FR-22 |
| `isActive` | `boolean` | Yes | Default `true`; inactive codes fail sign-in | None | FR-01 |

### 2.2 `ATTEMPT` (Key: `attempts:<studentId>`)

| Attribute | Type | Mandatory | Validation / Domain | PII Level | Trace |
|---|---|---|---|---|---|
| `id` | `string (UUID)` | Yes | Unique attempt identifier | None | FR-06 |
| `studentId` | `string` | Yes | FK → `STUDENT.id` | Indirect | FR-06, NFR-03 |
| `setId` | `string` | Yes | FK → `PRACTICE_SET.id` (from Git bundle) | None | FR-06 |
| `startedAt` | `ISO-8601 UTC` | Yes | Server timestamp | None | FR-12 |
| `completedAt` | `ISO-8601 UTC` | No | Null while in progress | None | FR-11 |
| `correct` | `integer >= 0` | Yes | Server-computed count | None | FR-06, ADR-0003 |
| `total` | `integer > 0` | Yes | Total questions in set | None | FR-06 |
| `seconds` | `integer >= 0` | Yes | Elapsed study duration | None | FR-12 |
| `perSkill` | `JSON map` | Yes | `{ grammar: {c,t}, vocab: {c,t}, reading: {c,t}, listening: {c,t} }` | None | FR-11, FR-12 |

### 2.3 `MISTAKE` (Key: `mistakes:<studentId>`)

| Attribute | Type | Mandatory | Validation / Domain | PII Level | Trace |
|---|---|---|---|---|---|
| `questionId` | `string` | Yes | FK → `QUESTION.id` | None | FR-08 |
| `wrongCount` | `integer >= 1` | Yes | Incremented on each miss | None | FR-08 |
| `lastWrongAt` | `YYYY-MM-DD` | Yes | Vietnam date (UTC+7) | None | FR-08 |
| `resolved` | `boolean` | Yes | Set `true` after student answers correctly in mistake re-practice | None | FR-08, TC-08 |

### 2.4 `CARD_PROGRESS` (Key: `flashcards:<studentId>`)

| Attribute | Type | Mandatory | Validation / Domain | PII Level | Trace |
|---|---|---|---|---|---|
| `cardKey` | `string` | Yes | Format `<unitId>::<word>` | None | FR-09 |
| `box` | `integer` | Yes | Leitner box `1..6` (intervals: 1, 2, 4, 8, 16, 32 days) | None | FR-09, TC-09 |
| `due` | `YYYY-MM-DD` | Yes | Next scheduled review date (UTC+7) | None | FR-09 |
| `lapses` | `integer >= 0` | Yes | Count of resets back to box 1 | None | FR-09 |

### 2.5 `EXAM_ATTEMPT` (Key: `exams:<studentId>`)

| Attribute | Type | Mandatory | Validation / Domain | PII Level | Trace |
|---|---|---|---|---|---|
| `id` | `string (UUID)` | Yes | Unique exam session ID | None | FR-24 |
| `examId` | `string` | Yes | FK → bundled or imported exam | None | FR-24, FR-25 |
| `startedAtUtc` | `ISO-8601 UTC` | Yes | Server start clock | None | FR-24, TC-22 |
| `deadlineUtc` | `ISO-8601 UTC` | Yes | `startedAtUtc + durationMinutes` (server-enforced) | None | FR-24, TC-22 |
| `score10` | `decimal(4,2)` | No | `0.00` to `10.00` rounded to 0.25 | None | FR-24 |
| `status` | `enum` | Yes | `in_progress \| submitted \| expired` | None | FR-24 |

### 2.6 `LESSON` & `MONTH_LOCK` (Key: `ledger:<YYYY-MM>`)

| Attribute | Type | Mandatory | Validation / Domain | PII Level | Trace |
|---|---|---|---|---|---|
| `id` | `string` | Yes | Idempotent key `<studentId>:<YYYY-MM-DD>:<HHmm>` (prevents DEF-09) | Indirect | FR-15, FR-29, DEF-09 |
| `date` | `YYYY-MM-DD` | Yes | Vietnam date (UTC+7) | None | FR-15, TC-15 |
| `startTime` / `endTime` | `HH:mm` | Yes | 24-hour format; `endTime > startTime` | None | FR-15 |
| `status` | `enum` | Yes | `planned \| taught \| cancelled` | None | FR-15, FR-16 |
| `isOnline` | `boolean` | Yes | `true` if taught via Live Classroom | None | FR-26 |
| `topic` | `string(0..200)` | No | Lesson summary shown to parent | None | FR-19 |
| `homeworkSummary` | `string(0..300)` | No | Assigned homework text | None | FR-14, FR-19 |
| `monthLock.locked` | `boolean` | Yes | If `true`, all mutations for `<YYYY-MM>` return HTTP 409 | None | FR-17, TC-17 |
| `monthLock.lockedAt` | `ISO-8601 UTC` | No | Set when tutor locks month | None | FR-17 |

### 2.7 `MONTHLY_CONFIRMATION` (Key: `confirm:<YYYY-MM>:<studentId>`)

| Attribute | Type | Mandatory | Validation / Domain | PII Level | Trace |
|---|---|---|---|---|---|
| `yearMonth` | `YYYY-MM` | Yes | Target billing/attendance month | None | FR-20 |
| `studentId` | `string` | Yes | FK → `STUDENT.id` | Indirect | FR-20 |
| `status` | `enum` | Yes | `pending \| confirmed \| disputed` | None | FR-20, TC-19 |
| `parentNote` | `string(0..500)` | No | Optional comment if `disputed` | Low | FR-20 |
| `respondedAt` | `ISO-8601 UTC` | No | Server timestamp of parent action | None | FR-20 |

### 2.8 `MAIL_LOG` (Key: `mail_log:<YYYY-MM>`)

| Attribute | Type | Mandatory | Validation / Domain | PII Level | Trace |
|---|---|---|---|---|---|
| `id` | `string (UUID)` | Yes | Unique log entry | None | FR-23 |
| `type` | `enum` | Yes | `lesson_reminder_19h \| daily_checkin_22h \| parent_report` | None | FR-21, FR-22 |
| `recipientMasked` | `string` | Yes | Masked address (e.g., `p***@gmail.com`) | Low | FR-23, NFR-03 |
| `sentAt` | `ISO-8601 UTC` | Yes | Delivery timestamp | None | FR-23, TC-21 |
| `providerStatus` | `enum` | Yes | `sent \| failed` | None | FR-23 |

---

## 3. Data Retention & Privacy Rules (BR-09, NFR-03, NFR-04)

- **Zero Answer Keys in Public Shapes:** Bundled `QUESTION` files hold `{ id, stem, options, answerKey, explanationVi }`, but API serializers strip `answerKey` and `explanationVi` before sending to Student UI (ADR-0003, NFR-02, TC-07).
- **Nightly Backup:** Automated export of all `app_kv` rows stored encrypted off-platform; verified restore script documented in Operations Runbook (NFR-04).
- **Archival Plan:** `attempts:*` and `mail_log:*` partition by `<YYYY-MM>` to prevent unbounded single-document growth.
