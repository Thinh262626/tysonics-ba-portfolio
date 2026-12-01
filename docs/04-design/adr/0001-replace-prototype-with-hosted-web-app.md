---
status: accepted
date: 2026-11-19
decision-makers: Lead Tutor, Business Analyst
---

# ADR-0001 Replace the sandboxed prototype with a hosted web app

## Context and Problem Statement

The first prototype ran as eight single-file pages inside a sandboxed artifact platform. Students could not download handouts or view PDFs, and pages could not share data, so results had to be copied into chat messages as codes. How do we deliver a tool students can use every day?

## Decision Drivers

* Students are anonymous visitors on phones
* Files must download and PDFs must display
* One shared database across student, tutor and parent views
* Zero budget, one maintainer

## Considered Options

* Keep the sandboxed prototype and work around its limits
* Adopt an off-the-shelf LMS
* Build a web app (Next.js) on free hosting (Vercel) with a free database (Supabase)

## Decision Outcome

Chosen option: "Build a web app on free hosting", because it is the only option that removes the platform limits (downloads, PDF, shared data) and fits the tutor's own workflow (ledger, parent confirmation, entrance-exam tracks) at zero cost.

### Consequences

* Good, because one link serves students, tutor and parents with shared data.
* Good, because content and code are versioned in Git and checked by a quality gate.
* Bad, because the team now owns hosting configuration, environment variables and backups.

### Confirmation

Go-live on 25 Nov 2026. The download and inline-PDF tests (TC-05) pass on phones.
