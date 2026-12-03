# TYSONICS Learning Platform: Business Analysis Case Study

End-to-end business analysis documentation for a real product: a web platform that runs a private English tutoring practice. The set covers the full delivery cycle, from discovery to release and handover.

> **My role:** Business Analyst and Product Owner on a self-initiated project for my own tutoring practice. I ran discovery, wrote the requirements, directed AI coding agents (Claude Code, Antigravity) that implemented the code, designed the quality gates and accepted every release.
>
> **Timeline:** prototype in early Nov 2026 → re-plan on 19 Nov → production on 25 Nov → 5 change requests by 1 Dec 2026.
>
> **Privacy:** the students are minors. All people appear as personas, and no names, codes, emails or private URLs are included. The product repository is private.

## The problem

A one-tutor practice ran on Word files sent through chat, paper homework and a month-end ledger rebuilt from memory. A first prototype built on a sandboxed platform could not download files, show PDFs or share data, and an audit found wrong answer keys in the practice questions.

## The solution

A mobile-first web app with three areas:

| Area | Highlights |
|---|---|
| Students | Class-code sign-in, materials in the browser, server-graded practice with explanations, mistake notebook, spaced-repetition flashcards, listening studio, timed mock exams, homework upload |
| Tutor | Dashboard by student and skill, month calendar, evening confirmation, lockable monthly ledger, school grades, question bank and exam import, mailbox log, live classroom |
| Parents | Read-only progress portal and monthly session confirmation through signed links |

Plus automated reminders (19:00 the evening before each lesson, 22:00 check-in), a 19-step quality gate, CI and nightly backups. It runs on free tiers.

## In numbers (real counts)

| Item | Count |
|---|---|
| Business requirements / rules | 11 / 14 |
| Functional / non-functional requirements | 32 / 7 |
| Use cases / user stories / UAT cases | 6 / 24 / 27 |
| Defects logged and closed | 12 (3 critical privacy) |
| Content protected by the quality gate | 8,503 questions in 183 sets · 494 handouts and tutor documents |
| Product size | 29 screens · 64 API endpoints |

## Document map

| Phase | Document |
|---|---|
| 1. Initiation | [Project charter and business case](docs/01-initiation/01-project-charter-and-business-case.md) · [Stakeholder register and RACI](docs/01-initiation/02-stakeholder-register-and-raci.md) |
| 2. Analysis | [Elicitation summary](docs/02-analysis/03-elicitation-summary.md) · [As-Is / To-Be and gap analysis](docs/02-analysis/04-as-is-to-be-and-gap-analysis.md) |
| 3. Requirements | [BRD](docs/03-requirements/05-business-requirements-document.md) · [SRS](docs/03-requirements/06-software-requirements-specification.md) · [Use cases](docs/03-requirements/07-use-case-specifications.md) · [Backlog and user stories](docs/03-requirements/08-product-backlog-and-user-stories.md) |
| 4. Design | [Solution architecture and data model](docs/04-design/09-solution-architecture-and-data-model.md) · [Wireframes and screen flow](docs/04-design/09b-wireframes-and-screen-flow.md) · [Screen FSD & Error matrix](docs/04-design/09c-screen-functional-spec-and-error-matrix.md) · [Data dictionary & KV spec](docs/04-design/09d-data-dictionary-and-erd-spec.md) · [REST API contract](docs/04-design/09e-rest-api-contract-spec.md) · [RBAC & Minor privacy matrix](docs/04-design/09f-rbac-and-minor-privacy-matrix.md) · [UML state & sequence diagrams](docs/04-design/09g-uml-state-and-sequence-diagrams.md) · [Architecture decisions](docs/04-design/adr/) |
| 5. Testing | [Test strategy and defect log](docs/05-testing/10-test-strategy-and-defect-log.md) · [UAT plan and cases](docs/05-testing/11-uat-plan-and-test-cases.md) · [Executable UAT scripts & RCA](docs/05-testing/11b-executable-uat-scripts-and-rca.md) · [Traceability matrix](docs/05-testing/12-requirements-traceability-matrix.md) |
| 6. Release | [Release plan, change requests, release notes](docs/06-release/13-release-plan-and-notes.md) · [Operations runbook](docs/06-release/14-operations-runbook-and-handover.md) · [RAID log & Governance](docs/06-release/14b-raid-log-and-governance.md) |
| 7. User guides | [English](docs/07-user-guides/15-user-guide-en.md) · [Tiếng Việt](docs/07-user-guides/16-huong-dan-su-dung-vi.md) |
| Summary | [Project highlights and case stories](docs/08-career/17-project-highlights-and-case-stories.md) |

Word versions of every document are in [`word/`](word/).

## How the delivery worked

```mermaid
flowchart TB
    D[Discovery<br/>5 Whys, content audit] --> R[Requirements<br/>BRD, SRS, stories]
    R --> T[Tickets for AI agents]
    T --> B[Branch → quality gate → CI → preview]
    B --> A{BA acceptance}
    A -- reject --> T
    A -- accept --> P[Production]
    P --> U[UAT and audit] --> R
```

## Traceability as a gate

Every ID (BR, FR, NFR, UC, US, TC, DEF, CR, ADR) is defined once in [`traceability/requirements-register.csv`](traceability/requirements-register.csv). Running

```bash
node tools/check-trace.mjs
```

fails if any document cites an unknown ID, if a requirement has no business parent, or if a delivered story has no test. It also regenerates the [RTM](docs/05-testing/12-requirements-traceability-matrix.md). `tools/privacy-check.sh` blocks any commit that contains personal data.

## Standards and techniques applied

| Area | Standard or technique |
|---|---|
| Business analysis approach | IIBA BABOK® Guide v3: planning, elicitation, requirements life-cycle management, strategy analysis, solution evaluation |
| Requirements specification | ISO/IEC/IEEE 29148:2018 SRS structure; ISO/IEC 25010 quality attributes |
| Prioritisation and stories | MoSCoW, INVEST user stories, Gherkin (Given/When/Then) acceptance criteria, story mapping |
| Modelling | BPMN-style process flows (As-Is / To-Be), UML use case and sequence diagrams, ERD, C4 model, low-fidelity wireframes and screen flow |
| Stakeholder management | Stakeholder register, power–interest grid, RACI matrix, communication plan |
| Analysis | Root-cause analysis (5 Whys), gap analysis, content audit |
| Design governance | Architecture Decision Records (ADR) |
| Quality and change control | Requirements traceability matrix (RTM), UAT, defect severity model, change requests, release checklist |

---
Author: Lê Tần Thịnh · Business Analyst
