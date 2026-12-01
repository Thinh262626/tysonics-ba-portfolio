# Stakeholder Register and RACI

| Field | Value |
|---|---|
| Version | 1.1 |
| Last updated | 2026-12-01 |
| Technique | Stakeholder register, power–interest grid, RACI (BABOK v3: Business Analysis Planning and Monitoring) |

> Real people are replaced by personas. The students are minors. Their names, class codes and contact details never appear in project documents.

## 1. Stakeholder register

| ID | Stakeholder | Role in the project | Interests and needs | Influence | Interest | Engagement approach |
|---|---|---|---|---|---|---|
| SH-01 | Lead Tutor | Sponsor, business owner, domain expert, main user of the tutor area | Less admin, protected answer keys, better student results, a professional image to parents | High | High | Daily working sessions, acceptance of every release |
| SH-02 | Business Analyst | Elicits, specifies and accepts requirements. Directs the coding agents | Clear scope, testable requirements, traceability | High | High | Owns this document set |
| SH-03 | Students (Grades 9, 11, 12) | End users of the student area | Easy on a phone, quick feedback, no login hassle | Medium | High | Observed while they used the app. Feedback through the tutor |
| SH-04 | Parents | Receive reports, confirm monthly sessions | Know what their child did and what they pay for | Medium | Medium | Monthly report and confirmation link |
| SH-05 | Teaching Assistant | Copied on reminders and homework emails | Know tomorrow's schedule and submissions | Low | Medium | Email copies only |
| SH-06 | AI coding agents (Claude Code, Antigravity) | Implement code on branches under the BA's acceptance | Precise tickets, a quality gate to pass | Low | n/a | Written tickets, branch per change, review before merge |
| SH-07 | Platform providers (Vercel, Supabase, email service) | Hosting, database, realtime, email | Terms of the free tier | Medium | Low | Monitor limits |

## 2. Power–interest grid

```mermaid
quadrantChart
    title Stakeholder power and interest
    x-axis Low interest --> High interest
    y-axis Low power --> High power
    quadrant-1 Manage closely
    quadrant-2 Keep satisfied
    quadrant-3 Monitor
    quadrant-4 Keep informed
    Lead Tutor: [0.9, 0.95]
    Business Analyst: [0.85, 0.8]
    Students: [0.85, 0.45]
    Parents: [0.62, 0.4]
    Teaching Assistant: [0.55, 0.2]
    Platform providers: [0.2, 0.55]
```

## 3. RACI matrix

R = Responsible, A = Accountable, C = Consulted, I = Informed.

| Activity | Lead Tutor | BA | Coding agents | Students | Parents | Assistant |
|---|---|---|---|---|---|---|
| Business case and scope | A | R | – | – | – | – |
| Elicitation and process analysis | C | A/R | – | C | – | – |
| Business requirements (BRD) | A | R | – | – | – | – |
| Software requirements (SRS), user stories | C | A/R | C | – | – | – |
| Content (questions, handouts) | A/R | C | – | – | – | – |
| Implementation | I | A | R | – | – | – |
| Quality gate and CI | I | A | R | – | – | – |
| User acceptance testing | A | R | – | C | – | – |
| Release to production | A | R | R | I | I | – |
| User guides and training | C | A/R | – | I | I | I |
| Monthly report and confirmation | A/R | – | – | – | C | I |
| Operations, backup, restore | I | A/R | C | – | – | – |

## 4. Communication plan

| Audience | What | Channel | Frequency |
|---|---|---|---|
| Lead Tutor | Release notes, items to accept, decisions needed | Working session, chat | Each release |
| Students | What's new, how to use it | Banner on the student home, the tutor in class | When features change |
| Parents | Monthly report, confirmation request | Email with a signed link | Monthly |
| Assistant | Reminders, submissions | Email copy | Per event |
