# UAT Plan and Test Cases

| Field | Value |
|---|---|
| Version | 1.2 |
| Last updated | 2026-12-01 |
| Acceptor | Lead Tutor |
| Test lead | Business Analyst |

## 1. Plan

| Item | Detail |
|---|---|
| Objective | Confirm the platform supports the business processes in the BRD before each release |
| Scope | All Must and Should user stories; live classroom stories for 2.0-rc |
| Environments | Vercel preview per branch, the isolated local environment (no live data, no email), production (read-only checks with the demo account) |
| Test data | Demo student account; synthetic students in the isolated environment. **No real student data in test evidence** |
| Devices | iPhone-size viewport 390 × 844, small Android 360 × 800, iPad 768 × 1024, laptop 1280–1440 wide |
| Schedule | Cycle 1: release 1.0 (25 Nov) · Cycle 2: releases 1.1–1.4 (25–29 Nov) · Cycle 3: 2.0-rc (1 Dec) |
| Exit | All Must cases pass; no open Critical or High defect |

## 2. Test cases

Steps are abbreviated; each case lists the expected result that decides pass or fail.

| ID | Story | Preconditions | Steps | Expected result | Cycle | Result |
|---|---|---|---|---|---|---|
| TC-01 | US-01 | Active student | Open the app, enter the class code | Student home opens; cookie set; no list of students anywhere | 1 | Pass |
| TC-02 | US-01 | – | Submit `12a45`; then 11 wrong codes | Format message; then "wait N minutes" (429) | 1 | Pass |
| TC-03 | US-02 | Signed out | Open any tutor page | Redirected to the sign-in screen | 1 | Pass |
| TC-04 | US-03 | Signed in as student A | Request a file owned by student B | 404 "not found"; nothing rendered | 3 | Pass |
| TC-05 | US-03 | Signed in, 360 px | Open a Word handout | Renders as text, no horizontal scroll | 1 | Pass |
| TC-06 | US-04 | Set started | Pick an option; check nothing shows; confirm | Result, correct option and Vietnamese explanation appear only after Confirm | 1 | Pass |
| TC-07 | US-04 | Set started | Inspect the network payload of the questions | No correct-option field present | 1 | Pass |
| TC-08 | US-05 | – | Answer a question wrongly; open Mistakes | Question listed; graduates after 3 correct spaced reviews | 2 | Pass |
| TC-09 | US-06 | Cards due | Mark one Remembered and one Forgot | Box +1 with the new due date; forgotten card back to box 1 | 2 | Pass |
| TC-10 | US-07 | Listening track | Play, fill the dictation, submit | Score computed by the server | 2 | Pass |
| TC-11 | US-08 | One attempt | Open Results | Score and per-skill breakdown | 1 | Pass |
| TC-12 | US-09 | Activity today | Open the tutor dashboard | Study time and weak skills per student | 1 | Pass |
| TC-13 | US-10 | – | Add a school grade; open the parent link | Grade saved and visible on the portal | 2 | Pass |
| TC-14 | US-11 | – | Student uploads a photo of homework | Appears in the tutor's review list with a viewer | 1 | Pass |
| TC-15 | US-12 | Month unlocked | Tap a past date; record a taught lesson | Lesson saved; ledger count +1 | 1 | Pass |
| TC-16 | US-13 | Two pending lessons | Open Schedule on a phone | Dates read "Fri 20/11"; info above the buttons | 2 | Pass |
| TC-17 | US-14 | Month locked | Try to edit; open tuition | Edit refused; tuition hidden until passcode | 2 | Pass |
| TC-18 | US-15 | Parent link | Open it; change the token | Read-only data of one student; altered token rejected | 2 | Pass |
| TC-19 | US-16 | Confirmation sent | Confirm; then dispute on another month | Status Confirmed / Disputed recorded | 2 | Pass |
| TC-20 | US-17 | Lesson tomorrow, email on file | Run the reminder job in dry-run | Correct recipient, date and time in the generated email | 1 | Pass |
| TC-21 | US-18 | – | Send a test email; open Mailbox | Entry with time, recipient and category | 2 | Pass |
| TC-22 | US-19 | – | Start a mock exam; let the time run out | Auto-submitted by the server; 10-point score | 2 | Pass |
| TC-23 | US-20 | – | Paste an exam with a missing number | Rejected with an error message; valid text imports numbered 1…N | 2 | Pass |
| TC-24 | US-22 | Tutor broadcasting the student's own handout; student on 390 px | Tutor underlines a line | Underline under the same line on the phone (pixel check: 729 marked pixels in the same band on both screens) | 3 | Pass |
| TC-25 | US-23 | Notes typed, timer running | Reload; then switch to another student | Notes and timer restored; other student's notes empty; broadcasting off | 3 | Pass |
| TC-26 | US-24 | – | Put an out-of-range answer index in a set; run the gate | Gate fails naming the set; deploy blocked | 1 | Pass |
| TC-27 | US-03 | Signed out | Call text-to-speech and a music track | Both return 401 | 2 | Pass |

## 3. UAT sign-off

| Release | Scope | Result | Signed by | Date |
|---|---|---|---|---|
| 1.0 | Core student and tutor areas | Accepted | Lead Tutor | 25 Nov 2026 |
| 1.1–1.3 | Mistake review, mock exams, import, listening, parent portal, monthly confirmation, new learner tracks | Accepted | Lead Tutor | 25–28 Nov 2026 |
| 1.4 | Security and usability fixes (CR-04) | Accepted | Lead Tutor | 29 Nov 2026 |
| 2.0-rc | Live classroom v2 (CR-05) | **Pending**: retest after the last fixes, then a 2-minute production check with a real student | – | – |
