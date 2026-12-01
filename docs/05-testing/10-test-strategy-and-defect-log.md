# Test Strategy and Defect Log

| Field | Value |
|---|---|
| Version | 1.1 |
| Last updated | 2026-12-01 |
| Knowledge area | BABOK v3 – Solution Evaluation |

## 1. Test levels

| Level | What | Who | Tooling | When |
|---|---|---|---|---|
| Content checks | Answer keys, question structure, duplicates across sets, exam numbering, Word files open, no stray tutor names, listening scripts | Automated | Quality gate (19 checks) | Every content or code change, locally and by the auto-publisher |
| Unit and logic tests | Storage guard, spaced repetition, mistake notebook, skill statistics, exam timing and scale, exam text import, mail logic, parent report, Grade 12 flow, parent portal, avatar, listening grading | Automated | Quality gate | Every change |
| Type check | Whole code base | Automated | TypeScript | Every change |
| Continuous integration | Same gate on a clean machine | Automated | GitHub Actions | Every push |
| Preview check | Each branch deployed to its own URL | BA | Vercel preview | Before merging to main |
| Isolated end-to-end | Real pages in a headless browser on a server with **no** connection to live data or email | BA | Playwright scripts | Before merging risky changes |
| Responsive audit | Every page at 360, 390, 768, 1280 px: horizontal scroll, broken line wraps, console errors | BA | Playwright audit script | Each release, full audit on 29 Nov |
| UAT | Business scenarios with real usage | Lead Tutor + BA | [UAT cases](11-uat-plan-and-test-cases.md) | Each release |

**Isolated test environment.** The app runs locally with the database, email and secret keys blanked and a test passcode. The demo student account works there without a tutor session. No real student data is read or written, and no email is sent.

## 2. Entry and exit criteria

| Gate | Entry | Exit |
|---|---|---|
| Merge to main | Branch builds; gate passes locally | CI green, preview checked, BA acceptance |
| Release | All Must stories Done | No open Critical or High defect; UAT Must cases passed |
| Hotfix | Production defect with severity Critical or High | Fix plus a regression check for that defect |

## 3. Severity scale

| Severity | Meaning |
|---|---|
| Critical | Personal data or answer keys exposed, data loss, or the app unusable for students |
| High | A main function broken or wrong, with no work-around |
| Medium | Function degraded; work-around exists |
| Low | Cosmetic or wording |

## 4. Defect log

Real defects found during the audit of 29 Nov 2026 and the acceptance of live classroom v2 (1 Dec 2026).

| ID | Defect | Severity | Found by | Root cause | Fix | Status |
|---|---|---|---|---|---|---|
| DEF-02 | Live channel named after the student id, so a stranger could watch the tutor's screen or draw on a student's board | Critical | Security review | Predictable identifier used as an access secret | Channel name = HMAC(secret, student id), passed only to authorised pages (ADR-0004) | Closed 29 Nov |
| DEF-10 | Switching student in the live room kept the previous student's notes and homework-submission tabs | Critical | Acceptance test | Per-session state not reset on student change | State reset on switch; drafts stored per student and day; save is blocked until the new student's draft has loaded | Closed 1 Dec |
| DEF-11 | The live room opened another student's private test by default and broadcast its title | Critical | Review of acceptance screenshots | Material list not filtered or ordered by owner | Owner derived on the server; own files first; other students' files never broadcast, title replaced | Closed 1 Dec |
| DEF-01 | Tutor camera blocked | High | Responsive and functional audit | Security header `camera=()` denied the app itself | `camera=(self), microphone=(self)` | Closed 29 Nov |
| DEF-03 | Text-to-speech endpoint usable by anyone, unlimited | High | Security review | Endpoint had no authentication | Sign-in required; 300 requests per user per 10 minutes | Closed 29 Nov |
| DEF-06 | Student's strokes did not appear on the tutor's board until the window was resized | High | End-to-end test (two browser tabs) | Redraw waited for a resize event | Redraw immediately; each incoming stroke applied once | Closed 1 Dec |
| DEF-07 | Marks drifted off the text when the side panel opened | High | Design review, then end-to-end test | Paper centred in a fluid layout; strokes stored in layout pixels | Fixed paper width (904 px) scaled to fit; zoom scales paper and strokes together | Closed 1 Dec |
| DEF-09 | Lesson closed from the live room saved "now" as the start time with +1 h as the end, and duplicated on a second save | High | Code review during acceptance | Times built from the save moment; no id kept | Real start time from the session timer; created lesson id kept so later saves update | Closed 1 Dec |
| DEF-12 | Build failed: a server page called a function defined in a client-only module | High | CI | Server/client boundary | Client component renders nothing when there are no tracks | Closed |
| DEF-08 | Live room background transparent, showing the page behind | Medium | Responsive audit | Undefined colour token `--bg` | Use the defined surface token | Closed 1 Dec |
| DEF-04 | Tutor page title cut to "Sche…" on phones | Low | Responsive audit | Four controls crowding the title | Music control icon-only; mailbox moved into the menu | Closed 29 Nov |
| DEF-05 | Pending lessons showed `2026-11-20` and the buttons squeezed the text | Low | Responsive audit | Raw ISO date; single-row layout | "Fri 20/11"; text above buttons on phones | Closed 29 Nov |

### Defect metrics (29 Nov – 1 Dec)

| Severity | Found | Closed | Open |
|---|---|---|---|
| Critical | 3 | 3 | 0 |
| High | 6 | 6 | 0 |
| Medium | 1 | 1 | 0 |
| Low | 2 | 2 | 0 |

**Lesson learned:** two of the three Critical defects were privacy leaks between students, and both were found by reviewing evidence (screenshots, payloads) rather than by functional tests. A privacy scenario ("another student's data never appears") is now part of every live-classroom UAT run.
