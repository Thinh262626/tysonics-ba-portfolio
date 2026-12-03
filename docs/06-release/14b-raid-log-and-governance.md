# RAID Log & Change Governance

| Field | Value |
|---|---|
| Version | 1.0 |
| Last updated | 2026-12-03 |
| Scope | Risks, Assumptions, Issues, External Dependencies, and Change Control for TYSONICS Learning Platform |
| Traceability | BR-09, BR-10, BR-11, NFR-04, NFR-05, NFR-06, CR-01..CR-05 |

---

## 1. Risk Register (R)

Scale: **Likelihood / Impact** = `1 (Low) – 5 (Critical)` · **Score** = `L × I`

| ID | Risk Description | L | I | Score | Mitigation / Contingency Plan | Owner | Status |
|---|---|---|---|---|---|---|---|
| RSK-01 | **Minor PII leakage** across students or in public Git commits (BR-09, NFR-03) | 2 | 5 | 10 | Server-side session filtering, HMAC live channels (ADR-0004), `tools/privacy-check.sh` pre-commit gate, CR-04 audit. | BA / Lead Tutor | Mitigated |
| RSK-02 | **Accidental KV overwrite / shrinking write** wiping attempt or ledger history (NFR-06) | 2 | 5 | 10 | Guarded-write invariant refuses `>20%` collection shrinkage (`ERR-STORAGE-001`) + nightly off-platform backup & tested restore (NFR-04). | BA / Lead Tutor | Mitigated |
| RSK-03 | **Free-tier quota exhaustion** on Vercel Serverless or Supabase Realtime/DB (BR-11, NFR-05) | 3 | 3 | 9 | Keep static content (8,503 questions, 494 docs) in Git build bundle; archive `attempts:*` and `mail_log:*` monthly; monitor usage weekly. | BA / Lead Tutor | Monitoring |
| RSK-04 | **Faulty answer keys or malformed questions** reaching students (BR-10, FR-30, FR-31) | 2 | 4 | 8 | Mandatory 19-step automated quality gate runs locally and in CI before any deployment (`TC-26`). | BA / Lead Tutor | Mitigated |
| RSK-05 | **Email delivery throttling / spam filtering** for 19:00 reminders & 22:00 check-ins (FR-21, FR-22) | 3 | 2 | 6 | Dual provider support (Gmail SMTP / Resend) + full `mail_log` visibility (`FR-23`, `TC-21`) for manual fallback. | BA / Lead Tutor | Monitoring |
| RSK-06 | **AI coding agent regression** introducing subtle UI/auth bugs during rapid CRs | 3 | 4 | 12 | Branch → 19-step quality gate → CI → Preview URL → BA UAT sign-off before merge to `main`. | BA / Lead Tutor | Controlled |

---

## 2. Assumptions Log (A)

| ID | Assumption | Impact if Invalid | Validation Method |
|---|---|---|---|
| ASM-01 | Active student roster stays within small private-tutoring scale (`< 30` concurrent learners). | JSONB single-table `app_kv` (ADR-0002) would require migration to normalized SQL tables. | Review monthly active count & Supabase query latency. |
| ASM-02 | Students access materials primarily on 360 px mobile browsers with stable 4G/Wi-Fi. | Live Classroom strokes/audio could degrade on high-latency networks. | Mobile UAT at 360 px (`NFR-01`, `TC-05`, `TC-24`). |
| ASM-03 | Parents prefer zero-login signed links over creating/managing passwords. | Would need dedicated parent accounts if parents request multi-child dashboards. | Direct parent feedback on monthly confirmation (`FR-20`). |

---

## 3. Open Issues & Technical Debt Log (I)

| ID | Issue Description | Severity | Impact | Planned Action |
|---|---|---|---|---|
| ISS-01 | Unbounded growth of `attempts:*` and `mail_log:*` JSON documents over multiple terms. | Medium | Slower KV read/write latency after 6–12 months. | Partition keys by `<YYYY-MM>` and add quarterly archive script. |
| ISS-02 | Tutor question-bank editor writes to serverless filesystem (ephemeral on Vercel). | Medium | Direct production edits to questions are lost on redeploy. | Migrate editor to GitHub branch-and-commit API workflow passing CI quality gate (`FR-30`). |
| ISS-03 | Legacy disabled GitHub scheduled workflows remain in repo. | Low | Minor maintenance confusion. | Clean up unused workflow YAML files in next maintenance release. |

---

## 4. External Dependencies (D)

| ID | External Service | Purpose | Free-Tier Constraint | Fallback Strategy |
|---|---|---|---|---|
| DEP-01 | **Vercel** | Hosting, Next.js SSR/API, Cron (`19:00`, `22:00`) | Hobby execution limits & cron cadence | Standard Next.js app portable to any Node/Docker host. |
| DEP-02 | **Supabase** | PostgreSQL (`app_kv`) + Realtime broadcast | 500 MB DB, 200 concurrent realtime connections | Nightly JSON backup (NFR-04) restores to any Postgres instance. |
| DEP-03 | **Gmail SMTP / Resend** | Automated reminders & parent reports (`FR-21`, `FR-22`) | Daily send caps | Switchable provider env var + manual Zalo copy-paste fallback. |
| DEP-04 | **External TTS API** | Listening & pronunciation audio (`FR-10`, `FR-32`) | Rate limits / network availability | Automatic fallback to browser Web Speech API voice. |

---

## 5. Change Control Governance (CR-01..CR-05)

Every scope change follows a lightweight 5-step governance loop:
1. **Log Change Request (`CR-xx`)** in `traceability/requirements-register.csv` linked to a parent Business Requirement (`BR-xx`).
2. **Impact Analysis:** Identify affected screens (`SCR-xx`), API contracts, data keys, and privacy risks (`BR-09`).
3. **Implement on Feature Branch:** Direct AI coding agent with explicit Acceptance Criteria (Given/When/Then).
4. **Automated Gates:** Pass 19-step content/build quality gate + `node tools/check-trace.mjs` + `tools/privacy-check.sh`.
5. **BA UAT Acceptance & Release:** Verify on Vercel Preview URL, merge to `main`, and update Release Notes.
