# Project Charter and Business Case

| Field | Value |
|---|---|
| Project | TYSONICS Learning Platform |
| Document owner | Business Analyst |
| Sponsor | Lead Tutor (business owner) |
| Version | 1.2 |
| Status | Approved (retrospective record) |
| Last updated | 2026-12-01 |

> **About this document.** The platform was built in a short, fast cycle (prototype in early November 2026, re-plan on 19 Nov, production on 25 Nov). This charter records the business case and scope as they were agreed at the re-plan, with the changes that followed. Figures marked *target* or *estimate* have not been measured yet.

## 1. Background

A private English tutoring practice serves a small group of secondary-school students (Grades 9, 11 and 12) on three tracks: the school curriculum (Global Success), the Grade 10 entrance exam, and the national high-school graduation exam. Before this project, the practice ran on:

- Word files sent one by one through a chat app;
- answer keys kept in the same folders as student handouts;
- a paper or spreadsheet record of lessons, attendance and tuition;
- parents updated by individual messages;
- a first prototype built as a set of sandboxed, single-file web pages.

The prototype proved the idea but could not serve students every day (see [As-Is analysis](../02-analysis/04-as-is-to-be-and-gap-analysis.md)).

## 2. Problem statement

> The tutor spends a large share of non-teaching time distributing material, checking homework by hand and keeping records, while students cannot practise on their own between lessons and parents see progress only when the tutor writes to them.

Root causes found during discovery:

1. **No single place for material.** Files were scattered across chats; students lost them and opened Word documents badly on phones.
2. **No self-practice with feedback.** Exercises were on paper; a student found out what was wrong only at the next lesson.
3. **Records were manual.** Lessons, attendance and the monthly total were reconstructed at month end.
4. **Content errors reached students.** An audit of the first 138 questions found answer-key and wording errors (two questions with two correct options, one question with the gap in the wrong place, and others).
5. **The prototype platform was the wrong foundation.** The sandbox blocked downloads, PDF viewing and shared data between pages.

## 3. Business objectives

| ID | Objective | Measure | Target |
|---|---|---|---|
| OBJ-1 | One place for all learning material | Share of active material reachable from the app | 100 % of current handouts (*target*) |
| OBJ-2 | Students practise between lessons | Students with at least 3 practice sessions a week | 80 % of active students (*target*) |
| OBJ-3 | Less admin per lesson | Tutor minutes spent on records per lesson | Under 2 minutes (*target*; baseline estimated at about 10) |
| OBJ-4 | Parents informed without manual messages | Months closed with a parent report sent from the app | 100 % (*target*) |
| OBJ-5 | No wrong answer key published | Content defects found by students after release | 0 (*target*), enforced by an automated gate |
| OBJ-6 | Near-zero running cost | Monthly hosting and service cost | Within free tiers (*target*) |

These objectives map to business requirements BR-01 to BR-11 in the [BRD](../03-requirements/05-business-requirements-document.md).

## 4. Scope

### In scope

- A mobile-first student area: materials, practice sets, mistake notebook, vocabulary flashcards with spaced repetition, listening practice, mock exams, homework upload, results by skill.
- A tutor area: dashboard, calendar and lesson records, monthly ledger, school grades, homework review, question bank, exam import, mailbox log, settings.
- A parent portal and a monthly session confirmation, both opened by signed links.
- Automated email reminders and progress check-ins.
- A live classroom for online lessons (added by change request CR-05).
- An automated content and code quality gate, continuous integration, nightly backup.

### Out of scope

- Online payment and invoicing.
- Video conferencing (the platform links to an external meeting instead).
- A native mobile app.
- Self-registration of new students (the tutor creates accounts).
- Multi-tutor or multi-branch operation.

## 5. Options considered

| Option | Description | Cost | Fit | Decision |
|---|---|---|---|---|
| A. Keep the prototype | Fix single-file sandboxed pages | Low | Cannot download files, view PDFs or share data. Fails BR-01 and BR-03 | Rejected |
| B. Off-the-shelf LMS | Hosted LMS such as Google Classroom or Moodle | Low to medium | Generic. No Vietnamese tutoring workflow (ledger, parent confirmation, entrance-exam tracks). Answer keys are hard to protect | Rejected |
| C. Purpose-built web app on free tiers | Next.js on Vercel, Supabase, email service | Low (free tiers) | Fits the workflow exactly. One person plus AI coding agents can maintain it | **Selected** |

The decision is recorded in [ADR-0001](../04-design/adr/0001-replace-prototype-with-hosted-web-app.md).

## 6. Cost and benefit (indicative)

| Item | Estimate |
|---|---|
| Hosting, database, email | Free tiers (Vercel Hobby, Supabase Free, transactional email free quota) |
| Domain | Optional. A platform subdomain is used today |
| Build effort | About two weeks of evenings: the tutor as business owner, one BA, and AI coding agents for implementation |
| Expected benefit | Admin time per lesson cut from about 10 to under 2 minutes (*estimate*), more practice between lessons, and a clearer value story for parents (retention) |

## 7. High-level milestones

| Milestone | Date | Status |
|---|---|---|
| M0 Prototype on sandboxed pages | Early Nov 2026 | Done, retired |
| M1 Discovery, content audit and re-plan | 19 Nov 2026 | Done |
| M2 Phases 0 to 4 built (data, student area, tutor area, reminders, flashcards) | 19 to 24 Nov 2026 | Done |
| M3 Production go-live, version 1.0 | 25 Nov 2026 | Done |
| M4 Enhancements 1.1–1.3: mistake notebook review, mock exams, exam import, Grade 12 and Grade 9 entrance tracks, listening studio, parent portal, monthly confirmation | 25 to 28 Nov 2026 | Done |
| M5 Security and usability audit, fixes released (1.4) | 29 Nov 2026 | Done |
| M6 Live classroom v2, release candidate | 1 Dec 2026 | In acceptance |

## 8. Key risks

| Risk | Likelihood | Impact | Response |
|---|---|---|---|
| Personal data of minors exposed | Low | High | Class codes instead of accounts, per-student data filters, secret channel names, security audit (CR-04) |
| Wrong answer key published | Medium | High | Automated quality gate blocks the deploy (FR-30, FR-31) |
| Free-tier limits reached | Low | Medium | Small user base. Usage watched. Storage writes kept compact |
| Single maintainer | High | Medium | Documented process, quality gate, nightly backup, AI agents work on branches with review |
| Data loss | Low | High | Nightly backup with a tested restore script (NFR-04). Storage refuses unexpected shrinking writes (NFR-06) |

## 9. Roles

See the [stakeholder register and RACI](02-stakeholder-register-and-raci.md).

## 10. Approval

| Role | Decision | Date |
|---|---|---|
| Sponsor / Lead Tutor | Approved re-plan and option C | 19 Nov 2026 |
| Business Analyst | Prepared | 19 Nov 2026 |
