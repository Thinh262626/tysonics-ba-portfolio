# Elicitation Summary

| Field | Value |
|---|---|
| Version | 1.0 |
| Last updated | 2026-12-01 |
| Knowledge area | BABOK v3 – Elicitation and Collaboration |

This record lists only the elicitation that actually took place. The project had a single business owner, so there were no workshops or committees. Most of the evidence came from documents, the prototype and real use.

## 1. Techniques used

| # | Technique | With / on | Output |
|---|---|---|---|
| E-1 | Interviews (repeated working sessions) | Lead Tutor | Goals, pain points, workflow of a teaching month, priority calls (MoSCoW) |
| E-2 | Document analysis | About 500 Word handouts and answer keys, the tutor's lesson log, tuition notes | Content model (programme → unit → set → question), naming rules, the need to separate student and tutor files |
| E-3 | Prototype review | The first sandboxed prototype (8 single-file pages) | Platform limits: downloads blocked, PDF viewer blocked, no shared data. Led to ADR-0001 |
| E-4 | Content audit | First 138 questions of the question bank | Classes of content defect (see §3). Led to BR-10 and the quality gate |
| E-5 | Observation | Students using the live product on phones; tutor using the tutor area during real lessons | Layout problems at 360–390 px, wording that confused students, admin steps that could be removed |
| E-6 | Interface analysis | Email provider, hosting, database, text-to-speech, dictionary | Constraints of the free tiers and authentication requirements |
| E-7 | Audit of the running system (29 Nov 2026) | Every page at 4 widths, every API, security headers | Defects DEF-01 to DEF-05 and the change request CR-04 |

## 2. Key findings

1. **The month is the unit of work.** Lessons are taught daily, but tuition, parent communication and confirmation all happen per month. The ledger must be lockable after review.
2. **Answer keys must never reach the student.** Some handouts come in pairs (student copy and copy with answers). Anything named as an answer key, lesson plan or tutor copy has to stay in the tutor area.
3. **Students won't manage passwords.** A short class code that the tutor hands out is enough. The list of students must never be shown.
4. **Phones first.** Every student used a phone. Tablets and laptops were rare.
5. **Parents care about attendance and results, not detail.** A monthly summary plus a way to confirm sessions answers most of their questions.
6. **The tutor teaches online too.** Online lessons need a shared document and whiteboard that the student can see and write on.

## 3. Content audit result (E-4)

| Defect class | Count in 138 questions | Root cause |
|---|---|---|
| Meaningless item (gap in the wrong place) | 1 | Written in a hurry and never re-checked |
| Two correct options | 2 | Careless distractors |
| Other answer-key and wording errors | Several | No independent check before publishing |

Decision: every question set passes an automated check of answer keys, structure and cross-set duplicates before it can be deployed (FR-30, FR-31). The gate has since grown to 19 checks.

## 4. Open questions log (sample)

| ID | Question | Owner | Resolution |
|---|---|---|---|
| Q-01 | Do parents need a login? | Lead Tutor | No. A signed, read-only link per student |
| Q-02 | Can tuition figures be on the same screen as the ledger? | Lead Tutor | Yes, but hidden behind a second passcode (FR-18) |
| Q-03 | Should the live classroom record video? | Lead Tutor | No. Out of scope. The meeting tool handles video |
| Q-04 | Where does a lesson go if it was not on the calendar? | BA | The live classroom creates it on close, using the real start time (FR-29) |
