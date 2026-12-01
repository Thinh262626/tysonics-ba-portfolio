# Operations Runbook and Handover

| Field | Value |
|---|---|
| Version | 1.0 |
| Last updated | 2026-12-01 |
| Audience | Maintainer (BA), Lead Tutor |

## 1. Service overview

| Component | Provider | Plan | Notes |
|---|---|---|---|
| Web app and scheduled jobs | Vercel | Hobby (free) | Deploys from the main branch |
| Database and realtime | Supabase | Free | One key-value table for live data, broadcast channels |
| Email | Gmail SMTP or Resend | Free quota | Mode chosen by configuration. Dry-run when no credentials |
| Source and CI | GitHub | Free, private repository | Quality gate on every push |
| Backup | Maintainer's machine, scheduled nightly at 02:30 | – | Every live key dumped to dated files |

## 2. Routine operations

| Task | Frequency | How | Owner |
|---|---|---|---|
| Check the nightly backup | Weekly | Open the backup folder; the newest file is from last night | BA |
| Review the mailbox log | Weekly | Tutor area → Mailbox; look for failed sends | Lead Tutor |
| Close the month | Monthly | Ledger → review → lock → send confirmation (UC-05) | Lead Tutor |
| Add a student | On enrolment | Settings → roster: name, nickname, programme, optional email; hand out the code privately | Lead Tutor |
| Publish new material | As needed | Put the file in the student or tutor folder with the naming rule (programme prefix; answer keys marked) → gate → publish | Lead Tutor / BA |
| Rotate a class code | If a code leaks | Settings → change the code; tell the student privately | Lead Tutor |

## 3. Incident playbook

| Symptom | Likely cause | First action |
|---|---|---|
| Students see "materials missing" | Deployment without content, or a failed database read | Check the last deployment and gate log; promote the previous deployment if needed |
| Pages fail with a storage error | Database unavailable | The app refuses to write when a read fails (protects data). Check the provider status page; no manual data fix |
| No reminder emails | Email credentials expired or quota reached | Mailbox log → error text; renew credentials |
| "Broadcast to student" shows a configuration error | Realtime public key missing in production | Add the variable and redeploy |
| Wrong answer reported by a student | Content defect that slipped past the gate | Fix the question, add a gate rule if a new class of error, publish |
| Data lost or corrupted | Bad write or bug | Restore the affected key from the latest backup with the restore script, then investigate |

## 4. Security housekeeping

- Never print or share secrets, class codes or tokens in tickets, chats or screenshots.
- Tests run in the isolated environment (no live data, no email).
- Tuition passcode must be set in production. Without it the code falls back to a built-in default (backlog item: make it mandatory).

## 5. Handover checklist

| Item | Where |
|---|---|
| Business and software requirements | This repository, `docs/03-requirements` |
| Architecture and decisions | `docs/04-design` |
| Release process and go-live checklist | `docs/06-release/13-release-plan-and-notes.md` |
| User guides | `docs/07-user-guides` |
| Product repository process notes (Vietnamese) | Private product repository, `docs/` |
| Accounts and secrets | Held by the Lead Tutor; never in documents |
