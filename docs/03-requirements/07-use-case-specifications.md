# Use Case Specifications

| Field | Value |
|---|---|
| Version | 1.1 |
| Last updated | 2026-12-01 |
| Format | Fully dressed use cases (UML 2.5 use case model; main success scenario, alternative and exception flows) |

## Use case diagram

```mermaid
flowchart LR
    Student((Student))
    Tutor((Lead Tutor))
    Parent((Parent))
    Mail[[Email service]]
    RT[[Realtime service]]
    Student --- UC01([UC-01 Enter the class])
    Student --- UC02([UC-02 Complete a practice set])
    Student --- UC03([UC-03 Review vocabulary])
    Tutor --- UC04([UC-04 Record and confirm a lesson])
    Tutor --- UC05([UC-05 Close the month and inform parents])
    Parent --- UC05
    UC05 --- Mail
    Tutor --- UC06([UC-06 Teach a live lesson])
    Student --- UC06
    UC06 --- RT
```

---

## UC-01: Enter the class with a class code

| **Use Case ID:** | UC-01 |
| ---: | :--- |
| **Actor:** | **Primary:** Student. **Secondary:** none |
| **Description:** | The student enters the 6-digit code from the tutor and lands on a personal home page. No password or account list is involved (BRL-01). |
| **Preconditions:** | 1. The tutor has created the student and handed out the code.<br>2. The student is not locked out by throttling. |
| **Postconditions:** | 1. A signed session cookie identifies the student for 180 days.<br>2. The student home shows programme, next lesson and assigned work. |
| **Priority:** | High. Gateway to every student function |
| **Frequency:** | Once per device, then only after the cookie expires |
| **Main Success Scenario:** | 1. Student opens the app link.<br>2. System shows a single code field.<br>3. Student types 6 digits and submits.<br>4. System finds an active student with that code.<br>5. System sets the session and opens the student home. |
| **Alternative Flows:** | **UC-01.AC.1: Code with spaces**<br>At step 3, spaces are removed before validation → continue at step 4. |
| **Exception Flows:** | **UC-01.EX.1: Wrong format**: not 6 digits → message "The class code has exactly 6 digits." Stay on the form.<br>**UC-01.EX.2: Unknown code**: failure recorded → message "Code not found, ask your tutor."<br>**UC-01.EX.3: Too many failures**: 10 within 15 min from one IP → "Wait N minutes" (HTTP 429). |
| **Non-functional Requirements:** | **Security:** no enumeration of students; demo account only with a tutor session in production (BRL-14). |
| **Traceability:** | FR-01, FR-03, TC-01, TC-02 |

---

## UC-02: Complete a practice set

| **Use Case ID:** | UC-02 |
| ---: | :--- |
| **Actor:** | **Primary:** Student |
| **Description:** | The student works through a unit's question set on the phone, gets instant feedback and builds a personal mistake notebook. |
| **Preconditions:** | 1. Student signed in (UC-01).<br>2. The set belongs to the student's programme and passed the quality gate. |
| **Postconditions:** | 1. The attempt is stored with score, time and per-skill results.<br>2. Wrong items are in the mistake notebook.<br>3. The tutor dashboard reflects the attempt. |
| **Priority:** | High. Core learning loop (BR-02) |
| **Frequency:** | Several times a week per student |
| **Main Success Scenario:** | 1. Student opens Practice and picks a unit and a set.<br>2. System starts an attempt and sends questions **without** answer keys.<br>3. Student selects an option.<br>4. Student taps Confirm.<br>5. System grades on the server and returns correct/incorrect, the right option and the explanation.<br>6. Steps 3–5 repeat for each question.<br>7. System shows the 10-point score, time and list of mistakes. |
| **Alternative Flows:** | **UC-02.AC.1: Review mistakes later**: from the results page the student opens the mistake notebook (FR-08). |
| **Exception Flows:** | **UC-02.EX.1: Session expired**: grading request returns 401 → student is asked to re-enter the class code. |
| **Includes:** | UC-01 |
| **Non-functional Requirements:** | **Security:** answer keys never in the page before grading (NFR-02). **Usability:** works at 360 px (NFR-01). |
| **Traceability:** | FR-06, FR-07, FR-08, FR-11, TC-06, TC-07, TC-08, TC-11 |

---

## UC-03: Review vocabulary with spaced repetition

| **Use Case ID:** | UC-03 |
| ---: | :--- |
| **Actor:** | **Primary:** Student |
| **Description:** | The student reviews the cards that are due today and learns up to 10 new cards, and the system schedules the next review. |
| **Preconditions:** | Student signed in; the programme has vocabulary cards. |
| **Postconditions:** | Each reviewed card has a new box and due date (BRL-06). |
| **Main Success Scenario:** | 1. Student opens Flashcards.<br>2. System shows the count of due and new cards.<br>3. Student flips a card, optionally listens to the pronunciation.<br>4. Student marks Remembered or Forgot.<br>5. System moves the card up a box or back to box 1 and sets the due date.<br>6. Repeat until the queue is empty; system shows today's summary. |
| **Alternative Flows:** | **UC-03.AC.1: Browse a unit**: student opens a unit list to read all cards without rating. |
| **Exception Flows:** | **UC-03.EX.1: Pronunciation unavailable**: the TTS service fails → the browser's own speech is used. |
| **Traceability:** | FR-09, FR-32, TC-09 |

---

## UC-04: Record and confirm a lesson

| **Use Case ID:** | UC-04 |
| ---: | :--- |
| **Actor:** | **Primary:** Lead Tutor. **Secondary:** Email service |
| **Description:** | The tutor schedules lessons on a month calendar, records what was taught, and confirms each evening any lessons still pending. |
| **Preconditions:** | Tutor signed in; the month is not locked. |
| **Postconditions:** | The lesson has a status (taught / cancelled / rescheduled), topic, homework and attendance; the ledger is updated. |
| **Main Success Scenario:** | 1. Tutor opens Schedule; system shows the month grid.<br>2. Tutor taps a date (past, today or future).<br>3. System opens the day panel with existing lessons.<br>4. Tutor adds or edits a lesson: time, student(s), online link, topic.<br>5. After teaching, tutor marks it Taught with attendance and homework.<br>6. System saves, updates the ledger and the student's "next lesson". |
| **Alternative Flows:** | **UC-04.AC.1: Evening confirmation**: at step 1 the system lists unconfirmed lessons with dates such as "Fri 20/11"; the tutor taps Taught & comment, Reschedule or Cancelled.<br>**UC-04.AC.2: From the live classroom**: the lesson is closed from UC-06. |
| **Exception Flows:** | **UC-04.EX.1: Month locked**: save refused with a message; tutor must unlock first (BRL-09). |
| **Traceability:** | FR-15, FR-16, FR-21, TC-15, TC-16, TC-20 |

---

## UC-05: Close the monthly ledger and inform parents

| **Use Case ID:** | UC-05 |
| ---: | :--- |
| **Actor:** | **Primary:** Lead Tutor. **Secondary:** Parent, Email service |
| **Description:** | At month end the tutor reviews each student's sessions, locks the month and sends the parent a report with a confirmation link. |
| **Preconditions:** | All lessons of the month have a status. |
| **Postconditions:** | Month locked; parent report sent; confirmation status Pending, then Confirmed or Disputed. |
| **Main Success Scenario:** | 1. Tutor opens Monthly ledger and picks the month.<br>2. System totals sessions per student; tuition stays hidden.<br>3. Tutor enters the tuition passcode to view amounts (optional).<br>4. Tutor locks the month.<br>5. Tutor sends the report; system emails the family address on file a signed confirmation link.<br>6. Parent opens the link and sees the month's sessions, hours and the tutor's evaluation; the parent portal (FR-19) shows progress and grades.<br>7. Parent taps Confirm; system records it. |
| **Alternative Flows:** | **UC-05.AC.1: Dispute**: at step 7 parent taps Dispute and adds a note → tutor reviews, unlocks if needed, corrects and resends (back to step 4). |
| **Exception Flows:** | **UC-05.EX.1: Invalid or altered link**: the signature check fails → "link not valid", no data shown. |
| **Non-functional Requirements:** | **Security:** the link shows one student only, read-only (BRL-11). |
| **Traceability:** | FR-17, FR-18, FR-19, FR-20, TC-17, TC-18, TC-19 |

---

## UC-06: Teach a live lesson and broadcast to the student

| **Use Case ID:** | UC-06 |
| ---: | :--- |
| **Actor:** | **Primary:** Lead Tutor. **Secondary:** Student, Realtime service |
| **Description:** | During an online lesson the tutor shows a document or whiteboard, marks it up, and the student sees the same marks on their phone and can write back. |
| **Preconditions:** | Tutor signed in; student signed in on their phone; realtime service configured. Status: release candidate. |
| **Postconditions:** | Lesson closed into the ledger (UC-04) with notes, homework and saved board images. |
| **Main Success Scenario:** | 1. Tutor opens Live classroom and picks the student.<br>2. System opens the room with the student's materials, restoring today's draft if any.<br>3. Tutor taps Start lesson; the timer starts from a stored timestamp.<br>4. Tutor taps Broadcast to student.<br>5. Student opens the app and taps "Watch the board"; the student's phone asks the tutor for the current state.<br>6. System shows the same document; the tutor's marks land on the same lines, scaled to the phone.<br>7. Student switches on Write and draws; the strokes appear on the tutor's board.<br>8. Tutor taps End lesson, checks topic, homework and attendance, and saves. |
| **Alternative Flows:** | **UC-06.AC.1: Tutor's own file**: the student sees the marks with a notice that the file is on the tutor's computer.<br>**UC-06.AC.2: Another student's private file**: the file is not sent and the title is replaced by a generic one. |
| **Exception Flows:** | **UC-06.EX.1: Tutor closes the tab**: no message for 50 seconds → the student's viewer closes automatically.<br>**UC-06.EX.2: Page reload**: the draft and timer are restored for the same student and day only. |
| **Non-functional Requirements:** | **Security:** secret channel name per student (ADR-0004). **Performance:** scrolling sends position only; each new stroke is sent alone; full snapshots are size-capped. |
| **Traceability:** | FR-26, FR-27, FR-28, FR-29, TC-24, TC-25 |

