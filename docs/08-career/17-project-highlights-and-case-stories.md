# Project Highlights and Case Stories

A one-page view of the business analysis outcomes. Every claim links to evidence in this repository.

## 1. Highlights

| Outcome | Evidence |
|---|---|
| Root cause of a failed prototype identified with a **5 Whys** analysis; rebuild decision recorded as an ADR | [As-Is / To-Be](../02-analysis/04-as-is-to-be-and-gap-analysis.md) · [ADR-0001](../04-design/adr/0001-replace-prototype-with-hosted-web-app.md) |
| **11 business requirements, 14 business rules** baselined in the BRD | [BRD](../03-requirements/05-business-requirements-document.md) |
| **32 functional and 7 non-functional requirements** specified to ISO/IEC/IEEE 29148, each with an acceptance criterion | [SRS](../03-requirements/06-software-requirements-specification.md) |
| **6 fully dressed use cases, 24 user stories** with Gherkin acceptance criteria | [Use cases](../03-requirements/07-use-case-specifications.md) · [Backlog](../03-requirements/08-product-backlog-and-user-stories.md) |
| **5 low-fidelity wireframes** and a screen flow, each element annotated and traced to a requirement | [Wireframes](../04-design/09b-wireframes-and-screen-flow.md) |
| **Requirements traceability matrix generated from a single register**; the build fails on an orphan requirement or an untested story | [RTM](../05-testing/12-requirements-traceability-matrix.md) |
| Content audit turned into a business rule and a **19-step automated quality gate** protecting **8,503 questions in 183 sets** | [Test strategy](../05-testing/10-test-strategy-and-defect-log.md) |
| Re-plan to production in **6 days**; **5 change requests** delivered the following week | [Release plan](../06-release/13-release-plan-and-notes.md) |
| **27 UAT cases**; **12 defects closed**, including **3 critical privacy defects** involving minors' data | [UAT](../05-testing/11-uat-plan-and-test-cases.md) · [Defect log](../05-testing/10-test-strategy-and-defect-log.md) |
| Bilingual user guides, release checklist and operations runbook handed over | [User guide](../07-user-guides/15-user-guide-en.md) · [Runbook](../06-release/14-operations-runbook-and-handover.md) |

## 2. Case stories (STAR)


### S1. The prototype that "worked" but couldn't be used
- **Situation:** A prototype was live, but students could not download handouts or open PDFs, and their results had to be copied into chat as codes.
- **Task:** Find out why and decide whether to fix it or replace it.
- **Action:** Reproduced the problem as an anonymous user. Performed a 5 Whys root-cause analysis and traced it to the sandboxed platform, which disables downloads, PDF viewing and shared data for anonymous visitors. Compared three options on cost and fit, and wrote ADR-0001.
- **Result:** A rebuild on a hosted web app. Production in 6 days. Downloads, inline PDF and one shared database for students, tutor and parents.

### S2. From a content audit to a quality gate
- **Situation:** Students found wrong answers in the practice sets.
- **Task:** Make sure no wrong key reaches a student again.
- **Action:** Audited 138 questions and classified the defects (two correct options, misplaced gap, wrong key). Wrote business rule BRL-13 and specified automated checks. Required the gate locally, in the auto-publisher and in CI.
- **Result:** A gate of 19 checks now protects 8,503 questions. Broken content cannot be deployed (TC-26).

### S3. Privacy defects found by reviewing evidence
- **Situation:** During acceptance of the live classroom, all functional tests passed.
- **Task:** Accept or reject the release.
- **Action:** Reviewed screenshots and network payloads instead of trusting green tests. Found that switching student kept the previous student's notes, and that another student's test was opened by default with its title sent to the wrong phone. Logged both as Critical (DEF-10, DEF-11) and specified owner-based filtering and per-student drafts.
- **Result:** Both fixed before release. A permanent privacy scenario was added to UAT.

### S4. "The marks are in the wrong place"
- **Situation:** The tutor's annotations appeared at the wrong positions on the student's phone.
- **Task:** Specify a fix both screens agree on.
- **Action:** Analysed the coordinate model (fluid layout, centred paper) and wrote the requirement "a mark lands on the same line regardless of either screen's size" (FR-27) with a measurable test (pixel band under the same line). Accepted a fixed-width "paper" design, scaled on both sides.
- **Result:** The measured test passes on a 390 px phone against a 1440 px tutor screen (TC-24).

## 3. Delivery model

The Business Analyst also acted as Product Owner. Implementation was delegated to AI coding agents (Claude Code, Antigravity) through written tickets, one branch per change, an automated quality gate, CI and a preview deployment. Every release was accepted by the BA against the acceptance criteria before it reached production.
