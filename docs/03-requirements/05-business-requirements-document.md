# Business Requirements Document (BRD)

| Field | Value |
|---|---|
| Project | TYSONICS Learning Platform |
| Version | 1.3 |
| Status | Baselined 19 Nov 2026, updated through change requests CR-01 to CR-05 |
| Last updated | 2026-12-01 |
| Related | [Charter](../01-initiation/01-project-charter-and-business-case.md) · [SRS](06-software-requirements-specification.md) · [Register](../../traceability/requirements-register.csv) |

## 1. Purpose

This document states **what the business needs** and **why**, independent of the technical solution. Each business requirement (BR) traces to functional requirements in the SRS and to acceptance tests in the [RTM](../05-testing/12-requirements-traceability-matrix.md).

## 2. Business context

A one-tutor English practice teaches a small, recurring group of secondary students, individually and online. Revenue depends on retention, and retention depends on parents seeing progress. The tutor's time is the scarce resource. See the [As-Is analysis](../02-analysis/04-as-is-to-be-and-gap-analysis.md).

## 3. Business requirements

| ID | Requirement | Rationale | Priority | Success measure |
|---|---|---|---|---|
| BR-01 | Centralise learning materials and make them usable on a phone | Files lost in chat. Word renders badly on phones | Must | Every active handout reachable in 2 taps from the student home |
| BR-02 | Self-practice with immediate, server-verified grading and explanations | Students wait a week for feedback | Must | Feedback shown right after each answer |
| BR-03 | Give the tutor a per-student view of progress and weak skills | Decisions were made from memory | Must | Tutor sees study time and weakest skills without opening each student |
| BR-04 | Cut tutor admin time for scheduling, attendance and the monthly ledger | Month end took hours | Must | A lesson can be recorded in under 2 minutes (*target*) |
| BR-05 | Keep parents informed with transparent reports and session confirmation | Disputes about the number of sessions; parents unaware of progress | Should | Every closed month has a report and a confirmation request |
| BR-06 | Automate reminders to reduce missed lessons and homework | Manual reminders were forgotten | Should | Reminder sent for every scheduled lesson with an email on file |
| BR-07 | Support exam preparation with timed mock exams | Entrance and graduation exams are timed | Should | Mock exam runs to time and gives a 10-point score |
| BR-08 | Support live online lessons with shared annotation | Online lessons relied on screen sharing only | Could | Student sees the tutor's marks on the same lines of the document |
| BR-09 | Protect minors' personal data and answer keys | Legal and reputational duty; answer keys are the tutor's IP | Must | No student can see another student's data or any answer key |
| BR-10 | Guarantee content quality before anything reaches students | Audit found wrong keys in the first 138 questions | Must | Zero wrong keys reported after release |
| BR-11 | Run on free tiers and stay maintainable by one person with AI agents | No IT staff, no budget | Must | Zero monthly cost; a documented, repeatable release process |

## 4. Business rules

| ID | Rule | Source |
|---|---|---|
| BRL-01 | A student signs in with a 6-digit class code issued by the tutor. There are no student passwords and no visible list of students. | Interview E-1 |
| BRL-02 | Files whose names mark them as answer keys, lesson plans or tutor copies are tutor-only and are never served to a student. | Document analysis E-2 |
| BRL-03 | A file that belongs to one student (named after that student) is visible only to that student and the tutor. | Document analysis E-2 |
| BRL-04 | A practice answer is graded only after the student confirms it. The correct option is revealed only after grading. | Interview E-1 |
| BRL-05 | After 10 failed student sign-ins (5 for the tutor) from one address within 15 minutes, sign-in is paused for 15 minutes. | Security analysis |
| BRL-06 | Vocabulary cards move through six boxes with review gaps of 1, 2, 4, 8, 16 and 32 days. A forgotten card returns to box 1. At most 10 new cards are introduced per day. | Learning-science input from the tutor |
| BRL-07 | A wrong answer leaves the mistake notebook after it has been answered correctly in three separate review sessions. | Interview E-1 |
| BRL-08 | Mock exams are timed by the server. Scores are reported on a 10-point scale. | Exam format of the national exams |
| BRL-09 | Once a month is locked, its lessons cannot be changed until the tutor unlocks it. | Interview E-1 |
| BRL-10 | Tuition amounts are visible only after a second passcode is entered. | Q-02 |
| BRL-11 | A parent link gives read-only access to one student's data. Parents can confirm or dispute the month. | Q-01 |
| BRL-12 | Lesson reminders go out the evening before (19:00, Vietnam time). The progress check-in goes out at 22:00. | Interview E-1 |
| BRL-13 | Content (questions, handouts) is published only if the automated quality gate passes. | Content audit E-4 |
| BRL-14 | A test account exists for demonstrations. In production it opens only while the tutor is signed in on the same browser. | Security analysis |

## 5. Stakeholder requirements (summary)

| Stakeholder | Needs | Business requirements |
|---|---|---|
| Lead Tutor | Less admin, a clear picture of each student, protected keys, a professional image | BR-03, BR-04, BR-05, BR-09, BR-10 |
| Students | Everything on the phone, instant feedback, short practice sessions | BR-01, BR-02, BR-07 |
| Parents | Transparency on attendance, results and tuition | BR-05 |
| Teaching Assistant | Know the schedule and submissions | BR-06 |
| Maintainer (BA plus agents) | Low cost, safe changes, recoverable data | BR-10, BR-11 |

## 6. Assumptions

- Every student has a smartphone with a recent browser.
- Parents and students have an email address that the tutor can store.
- The free tiers of the hosting, database and email providers remain available.

## 7. Constraints

- No budget for paid services or staff.
- One maintainer. Code changes are made by AI coding agents under BA acceptance.
- Personal data of minors (Vietnam Decree 13/2023 on personal data protection): collect the minimum and keep it private.

## 8. Out of scope

Online payment, video conferencing, native apps, student self-registration, multiple tutors.

## 9. Sign-off

| Role | Status | Date |
|---|---|---|
| Lead Tutor (sponsor) | Approved | 19 Nov 2026 |
| Business Analyst | Baselined; updated by CR-01 to CR-05 | 1 Dec 2026 |
