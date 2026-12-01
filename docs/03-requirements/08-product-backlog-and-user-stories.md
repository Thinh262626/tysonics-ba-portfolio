# Product Backlog and User Stories

| Field | Value |
|---|---|
| Version | 1.2 |
| Last updated | 2026-12-01 |
| Format | "As a … I want … so that …", acceptance criteria in Gherkin, MoSCoW priority, INVEST check |

## 1. Epics and story map

Story map after Jeff Patton: the backbone is the user's journey, and stories sit under each step in release order.

```mermaid
flowchart TB
    subgraph Backbone
      direction LR
      A1[Get in] --> A2[Learn] --> A3[Practise] --> A4[Get feedback] --> A5[Teach & record] --> A6[Report & close month]
    end
    A1 --- R1a["US-01 class code<br/>US-02 tutor passkey"]
    A2 --- R1b["US-03 materials<br/>US-06 flashcards<br/>US-07 listening"]
    A3 --- R1c["US-04 practice<br/>US-05 mistakes<br/>US-19 mock exam<br/>US-11 homework"]
    A4 --- R1d["US-08 results by skill<br/>US-09 tutor dashboard<br/>US-10 school grades"]
    A5 --- R1e["US-12 calendar<br/>US-13 evening confirm<br/>US-21..23 live classroom (2.0-rc)"]
    A6 --- R1f["US-14 ledger lock<br/>US-15 parent portal<br/>US-16 parent confirm<br/>US-17 reminders<br/>US-18 mailbox"]
```

| Epic | Goal | Stories | Business req. |
|---|---|---|---|
| E1 Access | Safe, frictionless sign-in | US-01, US-02 | BR-09 |
| E2 Learning content | Everything on the phone | US-03, US-06, US-07 | BR-01, BR-02 |
| E3 Practice and assessment | Practise with instant feedback | US-04, US-05, US-11, US-19, US-20 | BR-02, BR-07 |
| E4 Insight | Know where each student stands | US-08, US-09, US-10 | BR-03 |
| E5 Teaching operations | Fast records, clean month end | US-12, US-13, US-14, US-18 | BR-04 |
| E6 Parents and reminders | Families informed automatically | US-15, US-16, US-17 | BR-05, BR-06 |
| E7 Live classroom | Online lesson with shared marks | US-21, US-22, US-23 | BR-08 |
| E8 Quality | Nothing broken reaches students | US-24 | BR-10, BR-11 |

## 2. Backlog

| ID | User story | Priority | Release | Status |
|---|---|---|---|---|
| US-01 | As a **student**, I want to sign in with my class code so that I don't need an account or password. | Must | 1.0 | Done |
| US-02 | As the **tutor**, I want to sign in with Face ID / Touch ID so that my area is safe and quick to open. | Must | 1.0 | Done |
| US-03 | As a **student**, I want to open my programme's materials on my phone so that I never lose a handout. | Must | 1.0 | Done |
| US-04 | As a **student**, I want each answer checked as soon as I confirm it, with an explanation, so that I learn from the mistake right away. | Must | 1.0 | Done |
| US-05 | As a **student**, I want my wrong answers collected for later review so that I stop repeating them. | Should | 1.1 | Done |
| US-06 | As a **student**, I want the app to show me the words I am about to forget so that ten minutes a day is enough. | Should | 1.1 | Done |
| US-07 | As a **student**, I want listening tracks with dictation so that I train my ear outside class. | Should | 1.3 | Done |
| US-08 | As a **student**, I want my results shown by skill so that I know what to work on. | Must | 1.0 | Done |
| US-09 | As the **tutor**, I want one screen that tells me who studied, for how long and what is weak so that I plan the next lesson in a minute. | Must | 1.0 | Done |
| US-10 | As the **tutor**, I want to record school test grades so that parents see school results next to practice results. | Should | 1.0 | Done |
| US-11 | As a **student**, I want to upload my written homework as a photo or file so that my tutor can mark it before class. | Should | 1.0 | Done |
| US-12 | As the **tutor**, I want to schedule and record lessons on a month calendar so that the ledger builds itself. | Must | 1.0 | Done |
| US-13 | As the **tutor**, I want to see every unconfirmed lesson in the evening so that nothing is missing at month end. | Must | 1.0 | Done |
| US-14 | As the **tutor**, I want to lock a reviewed month so that it can't change after I've reported it. | Must | 1.0 | Done |
| US-15 | As a **parent**, I want a private page with my child's progress so that I don't have to ask. | Should | 1.3 | Done |
| US-16 | As a **parent**, I want to confirm or question the month's sessions so that billing is transparent. | Should | 1.3 | Done |
| US-17 | As a **student or parent**, I want a reminder the evening before a lesson so that nobody forgets. | Should | 1.0 | Done |
| US-18 | As the **tutor**, I want a log of all emails sent so that I can answer "did you send it?". | Could | 1.2 | Done |
| US-19 | As a **student**, I want a timed mock exam that behaves like the real one so that I practise under pressure. | Should | 1.1 | Done |
| US-20 | As the **tutor**, I want to paste an exam as text and have it checked so that I can add new mocks quickly. | Could | 1.2 | Done |
| US-21 | As the **tutor**, I want to mark up a document with pen, highlighter and underline during an online lesson so that I teach as on paper. | Could | 2.0-rc | In acceptance |
| US-22 | As a **student**, I want to see my tutor's marks on my phone on the same lines so that I can follow along. | Could | 2.0-rc | In acceptance |
| US-23 | As the **tutor**, I want my notes and timer to survive a reload so that a browser hiccup doesn't cost me the lesson record. | Could | 2.0-rc | In acceptance |
| US-24 | As the **maintainer**, I want faulty content to be blocked before deployment so that students never see a wrong key. | Must | 1.0 | Done |

All stories were checked against INVEST. US-21 to US-23 were split out of one oversized "live classroom" item so that each could be tested on its own.

## 3. Acceptance criteria (selected)

### US-01 Sign in with my class code
```gherkin
Feature: Student sign-in
  Scenario: Valid class code
    Given an active student with class code "<6 digits>"
    When the student submits that code
    Then the student home opens
    And a session cookie valid for 180 days is set

  Scenario: Wrong format
    When the student submits "12a45"
    Then the message "The class code has exactly 6 digits" is shown

  Scenario: Repeated failures
    Given 10 failed attempts from the same IP within 15 minutes
    When another attempt is made
    Then the response is "too many attempts" with the minutes to wait
```

### US-04 Practise and see why an answer is right
```gherkin
Feature: Server-graded practice
  Scenario: Answer is graded only after confirmation
    Given the student is on question 3 of a set
    When the student selects option B
    Then no result is shown yet
    When the student taps Confirm
    Then the server returns whether B is correct
    And the correct option and a Vietnamese explanation are shown

  Scenario: No answer key in the page
    Given a practice set has been started
    Then the questions sent to the browser contain no correct-option field
```

### US-06 Review vocabulary when it is due
```gherkin
Feature: Spaced repetition
  Scenario: Remembered card moves up
    Given a card in box 2 due today
    When the student marks it Remembered
    Then the card moves to box 3 and is due in 4 days

  Scenario: Forgotten card restarts
    Given a card in box 5
    When the student marks it Forgot
    Then the card returns to box 1 and is due today
```

### US-13 Confirm today's lessons in the evening
```gherkin
Feature: Pending lesson confirmation
  Scenario: Readable pending list
    Given two lessons on 20 and 21 November are still "scheduled"
    When the tutor opens Schedule
    Then a list "2 lessons waiting for confirmation" shows "Fri 20/11" and "Sat 21/11"
    And each item offers Taught & comment, Reschedule, Cancelled
```

### US-14 Close the month's ledger
```gherkin
Feature: Month lock
  Scenario: Locked month cannot be edited
    Given November is locked
    When the tutor tries to change a November lesson
    Then the change is refused with a message to unlock first

  Scenario: Tuition is protected
    When the tutor opens the ledger
    Then tuition amounts are hidden until the tuition passcode is entered
```

### US-22 See the tutor's marks on my phone
```gherkin
Feature: Live annotation broadcast
  Scenario: Mark lands on the same line
    Given the tutor is broadcasting the student's own handout
    And the student's phone is 390 px wide while the tutor's screen is 1440 px
    When the tutor underlines the third paragraph
    Then the student's screen shows the underline under the third paragraph

  Scenario: Side panel does not move the marks
    Given the tutor has underlined a line
    When the tutor opens the side panel
    Then the underline stays under the same line on both screens

  Scenario: Another student's file stays private
    Given the open file belongs to a different student
    When the tutor broadcasts
    Then the student's screen shows a generic title and no file content
```

### US-24 Block faulty content before it is published
```gherkin
Feature: Quality gate
  Scenario: Broken answer key
    Given a question whose answer index is outside its options
    When the quality gate runs
    Then it fails and names the set and the question
    And the deployment does not start
```

## 4. Definition of Ready / Done

| Ready | Done |
|---|---|
| Story traces to a BR | Code merged on main through a branch |
| Acceptance criteria written | Quality gate (19 checks) and CI green |
| Priority agreed with the Lead Tutor | Checked on the preview deployment at 390 px and 1280 px |
| No open question blocks it | Accepted by the Lead Tutor; register status updated |
