# UML State Machine & End-to-End Sequence Diagrams

| Field | Value |
|---|---|
| Version | 1.0 |
| Last updated | 2026-12-03 |
| Notation | UML 2.5 State Machine (`stateDiagram-v2`) & Sequence Diagrams (`sequenceDiagram`) |
| Traceability | FR-01, FR-03, FR-09, FR-15, FR-16, FR-17, FR-19, FR-20, FR-24, FR-26, FR-29, ADR-0004 |

---

## 1. State Machine: Lesson & Monthly Ledger Lifecycle (FR-15, FR-16, FR-17, FR-20, FR-29)

```mermaid
stateDiagram-v2
    [*] --> Planned : Tutor schedules lesson on calendar (FR-15)
    Planned --> Taught : Evening confirm (FR-16) or Live Room Close (FR-29)
    Planned --> Cancelled : Tutor marks cancelled before month lock
    Taught --> Locked : Tutor locks monthly ledger (FR-17)
    Cancelled --> Locked : Tutor locks monthly ledger (FR-17)
    Locked --> ParentPending : Tutor sends HMAC confirmation link (FR-20)
    ParentPending --> Confirmed : Parent confirms sessions
    ParentPending --> Disputed : Parent submits dispute note
    Disputed --> ParentPending : Tutor reviews note & re-sends updated report
    Confirmed --> [*]
```

---

## 2. State Machine: Timed Mock Exam Lifecycle (FR-24, TC-22)

```mermaid
stateDiagram-v2
    [*] --> InProgress : POST /api/exam/start (server records startedAtUtc & deadlineUtc)
    InProgress --> Submitted : Student clicks Submit before deadlineUtc + 5s
    InProgress --> Expired : Server clock passes deadlineUtc + 5s
    Submitted --> Graded : Server scores on 10-point scale & saves perSkill
    Expired --> Graded : Server grades saved answers up to deadline
    Graded --> [*]
```

---

## 3. State Machine: Spaced-Repetition Flashcard Leitner Boxes (FR-09, TC-09)

```mermaid
stateDiagram-v2
    [*] --> Box1 : New card introduced (due +1 day)
    Box1 --> Box2 : Rated Good / Easy (due +2 days)
    Box2 --> Box3 : Rated Good / Easy (due +4 days)
    Box3 --> Box4 : Rated Good / Easy (due +8 days)
    Box4 --> Box5 : Rated Good / Easy (due +16 days)
    Box5 --> Box6 : Rated Good / Easy (due +32 days)
    Box2 --> Box1 : Rated Again (lapses += 1)
    Box3 --> Box1 : Rated Again (lapses += 1)
    Box4 --> Box1 : Rated Again (lapses += 1)
    Box5 --> Box1 : Rated Again (lapses += 1)
    Box6 --> Box1 : Rated Again (lapses += 1)
```

---

## 4. Sequence Diagram: Student Sign-In with IP Throttling (FR-01, FR-03, TC-01, TC-02)

```mermaid
sequenceDiagram
    actor S as Student Browser
    participant API as POST /api/auth/student
    participant RL as IP Rate Limiter
    participant KV as Supabase app_kv
    S->>API: { classCode: "123456" }
    API->>RL: checkLimit(clientIp)
    alt Exceeded threshold
        RL-->>API: blocked (retryAfter)
        API-->>S: 429 ERR-AUTH-003 (Retry-After)
    else Within limit
        API->>KV: read roster:students
        alt Valid active code
            API->>RL: resetCounter(clientIp)
            API-->>S: 200 OK + Set-Cookie tysonics_student (HMAC, HttpOnly)
        else Invalid or inactive code
            API->>RL: incrementFailure(clientIp)
            API-->>S: 401 ERR-AUTH-002 (generic message)
        end
    end
```

---

## 5. Sequence Diagram: Monthly Ledger Lock & Parent Confirmation (FR-17, FR-19, FR-20, TC-17, TC-19)

```mermaid
sequenceDiagram
    actor T as Lead Tutor
    participant API as Next.js API
    participant KV as Supabase app_kv
    actor P as Parent Browser
    T->>API: POST /api/teacher/ledger/lock { yearMonth: "2026-11" }
    API->>KV: guardedWrite(ledger:2026-11, locked=true)
    API-->>T: 200 OK (month locked)
    T->>API: Request signed parent link (studentId, 2026-11)
    API-->>T: URL with HMAC token
    T->>P: Share signed link via Email/Zalo
    P->>API: GET /api/parent/report?token=<HMAC>
    API->>API: Verify HMAC signature & expiry
    API->>KV: Read student progress, grades, lessons (one student only)
    API-->>P: 200 OK (Read-only report)
    P->>API: POST /api/parent/confirm { status: "confirmed" }
    API->>KV: Save confirm:2026-11:<studentId>
    API-->>P: 200 OK (Recorded)
```

---

## 6. Sequence Diagram: Live Classroom HMAC Channel Join & Idempotent Close (FR-26, FR-29, ADR-0004, DEF-02, DEF-09)

```mermaid
sequenceDiagram
    actor T as Lead Tutor
    actor S as Student Phone
    participant API as Next.js API
    participant RT as Supabase Realtime
    participant KV as Supabase app_kv
    T->>API: POST /api/live/channel-token { studentId }
    API-->>T: { channel: HMAC(SECRET, studentId) }
    S->>API: POST /api/live/channel-token (from student cookie)
    API-->>S: { channel: HMAC(SECRET, session.studentId) }
    T->>RT: subscribe(channel)
    S->>RT: subscribe(channel) + request-frame
    T->>RT: sync-frame (904px surface + strokes)
    T->>API: POST /api/teacher/lessons (Close Lesson, idempotencyKey)
    API->>KV: Check existing key (studentId:date:startTime)
    alt Already exists
        API-->>T: 409 ERR-LEDGER-002 (no duplicate created)
    else New lesson
        API->>KV: guardedWrite(ledger:<YYYY-MM>)
        API-->>T: 200 OK (Lesson recorded)
    end
```
