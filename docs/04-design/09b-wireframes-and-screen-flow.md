# Wireframes and Screen Flow

| Field | Value |
|---|---|
| Version | 1.0 |
| Last updated | 2026-12-01 |
| Fidelity | Low-fidelity wireframes (layout, content, states). No visual design |
| Scope | 5 key screens: student sign-in, student home, practice question, tutor dashboard, monthly ledger |
| Notes | Drawn for this document set from the delivered screens and the SRS. The product UI is in Vietnamese; labels are shown in English. All names are personas |

Red numbered markers on each wireframe refer to the annotation table below it. Source file: [`wireframes/src/wireframes.html`](wireframes/src/wireframes.html).

## 1. Screen flow

```mermaid
flowchart TB
    subgraph Student[Student, mobile]
      S1[W-01 Sign-in<br/>class code] -->|valid code| S2[W-02 Home]
      S1 -->|wrong code or throttled| S1
      S2 --> S3[W-03 Practice question]
      S3 -->|next question| S3
      S3 -->|set finished| R[Results by skill]
      S2 --> M[Mistake notebook]
      M --> S3
      S2 --> F[Flashcards]
      S2 --> H[Homework upload]
      S2 --> LV[Live board viewer]
    end
    subgraph Tutor[Tutor, desktop]
      T0[Tutor sign-in<br/>passcode or passkey] --> T1[W-04 Dashboard]
      T1 --> C[Calendar and lesson record]
      C --> T2[W-05 Monthly ledger]
      T1 --> SUB[Submissions review]
      T1 --> LC[Live classroom]
    end
    T2 -->|signed link by email| P[Parent confirmation page]
    LC -.broadcast.-> LV
```

## 2. W-01 Student sign-in (mobile)

![W-01 Student sign-in](wireframes/W-01.png)

| # | Element | Behaviour and rules | Traces to |
|---|---|---|---|
| 1 | Class code field | One numeric field; spaces removed; exactly 6 digits | FR-01, UC-01 |
| 2 | Enter the class | Wrong format gives "The class code has exactly 6 digits"; success sets a signed session cookie | FR-01 |
| 3 | Tutor sign-in link | Opens the tutor sign-in (passcode or device passkey) | FR-02 |
| 4 | Unknown code message | Generic text, never reveals which codes exist | FR-01, NFR-03 |
| 5 | Throttle message | After 10 failures in 15 minutes from one IP; shows the wait time | FR-03 |

## 3. W-02 Student home (mobile)

![W-02 Student home](wireframes/W-02.png)

| # | Element | Behaviour and rules | Traces to |
|---|---|---|---|
| 1 | Next lesson card | Next scheduled lesson in Vietnam time, with topic | FR-15 |
| 2 | Continue learning | Last unfinished practice set and progress | FR-06 |
| 3 | Learning tiles | Materials of the student's own programme only; badges for due flashcards and open mistakes | FR-04, FR-08, FR-09, FR-10, FR-24 |
| 4 | Homework card | Upload a photo or file before the due date | FR-14 |
| 5 | Live banner | Shown only while the tutor broadcasts to this student | FR-27 |

Whole screen fits 360 px without horizontal scrolling (NFR-01).

## 4. W-03 Practice question (mobile)

![W-03 Practice question](wireframes/W-03.png)

| # | Element | Behaviour and rules | Traces to |
|---|---|---|---|
| 1 | Progress | Question number and progress bar; one question at a time | FR-06 |
| 2 | Options | One selection; the answer key is not in the page before grading | FR-06, NFR-02 |
| 3 | Confirm answer | Sends the choice to the server for grading; no instant guess-and-check | FR-06, UC-02 |
| 4 | Graded state | Student's answer marked; correct option highlighted | FR-07 |
| 5 | Explanation | Vietnamese explanation for every question | FR-07 |
| 6 | Mistake notice | Wrong answers are added to the personal mistake notebook | FR-08 |

## 5. W-04 Tutor dashboard (desktop)

![W-04 Tutor dashboard](wireframes/W-04.png)

| # | Element | Behaviour and rules | Traces to |
|---|---|---|---|
| 1 | Navigation | All tutor areas in one side menu | FR-12 |
| 2 | Today cards | Lessons waiting for confirmation, submissions to review, lessons today, inactive students | FR-14, FR-16 |
| 3 | Student table | Last activity, study time over 7 days, weak skills; default sort puts students who need attention first | FR-12, US-09 |

## 6. W-05 Monthly ledger (desktop)

![W-05 Monthly ledger](wireframes/W-05.png)

| # | Element | Behaviour and rules | Traces to |
|---|---|---|---|
| 1 | Month selector and status | Draft or Locked | FR-17 |
| 2 | Lock month | Allowed only when no lesson is unconfirmed; locked months are read-only until unlocked | FR-17, UC-05 |
| 3 | Ledger table | Sessions taught, cancelled, unconfirmed per student; parent confirmation status (not sent, pending, confirmed, disputed) | FR-17, FR-20 |
| 4 | Tuition mask | Amounts hidden until the separate tuition passcode is entered | FR-18 |
| 5 | Pre-lock check | Lists what blocks locking | FR-16, FR-17 |

## 7. Design rules applied

| Rule | Where |
|---|---|
| Mobile first for students: every student screen at 360 px | W-01, W-02, W-03 |
| One primary action per screen, visually strongest button | All |
| Errors explain what to do next, in plain language | W-01, W-05 |
| No personal data of one student visible to another | W-01 #4, W-02 #3 |
| Money hidden by default | W-05 #4 |
