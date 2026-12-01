# As-Is / To-Be Process and Gap Analysis

| Field | Value |
|---|---|
| Version | 1.1 |
| Last updated | 2026-12-01 |
| Techniques | Process modelling, root-cause analysis (5 Whys), gap analysis |

## 1. Process 1: Practice and homework

### As-Is

```mermaid
flowchart TB
    A[Tutor prepares Word handout] --> B[Sends file in chat]
    B --> C{Student opens it on phone?}
    C -- often badly --> D[Student prints or copies answers on paper]
    C -- lost / forgot --> X[No practice]
    D --> E[Brings work to next lesson]
    E --> F[Tutor marks by hand in class]
    F --> G[Feedback a week later]
```

### To-Be

```mermaid
flowchart TB
    A[Tutor publishes handout and question set] --> Q{Quality gate passes?}
    Q -- no --> A
    Q -- yes --> B[Available in the student's programme]
    B --> C[Student practises on phone]
    C --> D[Server grades after confirmation]
    D --> E[Correct answer and explanation shown at once]
    E --> F[Wrong items go to mistake notebook]
    D --> G[Tutor dashboard updates study time and weak skills]
```

## 2. Process 2: Lesson record, monthly ledger and parent communication

### As-Is

```mermaid
flowchart TD
    A[Lesson taught] --> B[Tutor notes it somewhere, if remembered]
    B --> C[End of month: rebuild list from chat and memory]
    C --> D[Count sessions, compute tuition]
    D --> E[Write each parent a message]
    E --> F{Parent disagrees?}
    F -- yes --> C
```

### To-Be

```mermaid
flowchart TD
    A[Lesson scheduled on the calendar] --> B[Reminder email the evening before]
    B --> C[Lesson taught, in person or in the live classroom]
    C --> D[Tutor records topic, homework and attendance in one click]
    D --> E[Unconfirmed lessons listed each evening]
    E --> F[Month end: ledger totals sessions]
    F --> G[Tutor reviews and locks the month]
    G --> H[Parent opens signed link and confirms or disputes]
    H --> I{Disputed?}
    I -- yes --> J[Tutor reviews that lesson] --> G
    I -- no --> K[Month closed]
```

## 3. Root cause: why did the first prototype fail? (5 Whys)

1. Why couldn't students download handouts? Because the download button did nothing.
2. Why did it do nothing? Because the page ran inside a sandbox that disables downloads for anonymous visitors.
3. Why were students anonymous? Because the prototype platform only grants storage and download rights to members of the author's organisation.
4. Why was that platform chosen? Because it was the fastest way to show a working idea.
5. Why did that matter later? Because the idea worked, and students began to use it every day, which the prototype platform was never designed for.

**Conclusion:** the problem was the platform, not the code. That led to a hosted web app with its own file store and database (ADR-0001).

## 4. Gap analysis

| Capability | As-Is | To-Be | Gap closed by |
|---|---|---|---|
| Material distribution | Files in chat | Programme library, opens in the browser | FR-04, FR-05 |
| Self-practice | Paper | Practice sets with instant server grading | FR-06, FR-07 |
| Learning from mistakes | None | Personal mistake notebook | FR-08 |
| Vocabulary | Word lists | Flashcards with spaced repetition | FR-09 |
| Listening | Audio files in chat | Listening studio with dictation | FR-10 |
| Progress view | Tutor's memory | Dashboard by student and skill | FR-11, FR-12 |
| Lesson records | Ad hoc | Calendar, evening confirmation | FR-15, FR-16 |
| Monthly ledger | Rebuilt by hand | Totals plus lock | FR-17, FR-18 |
| Parent communication | Individual messages | Portal plus confirmation link | FR-19, FR-20 |
| Reminders | Manual | Automatic emails | FR-21, FR-22 |
| Exam preparation | Printed papers | Timed mock exams | FR-24, FR-25 |
| Online lessons | Screen share only | Shared annotation with the student | FR-26 to FR-29 |
| Content quality | Not checked | Automated gate | FR-30, FR-31 |
| Data protection | Answer keys mixed with handouts | Separate stores, server grading, signed links | FR-01 to FR-03, FR-32, NFR-02, NFR-03 |
