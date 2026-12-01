---
status: accepted
date: 2026-11-19
decision-makers: Lead Tutor, Business Analyst
---

# ADR-0003 Grade every answer on the server

## Context and Problem Statement

In the prototype the answer key was shipped to the browser, so anyone could read it from the page source. Answer keys are the tutor's intellectual property, and a visible key makes practice meaningless. Where should grading happen?

## Considered Options

* Grade in the browser (fast, works offline, exposes keys)
* Grade on the server after the student confirms an answer

## Decision Outcome

Chosen option: "Grade on the server", because it is the only way to keep keys out of the browser (NFR-02).

### Consequences

* Good, because questions are sent in a public shape with no answer field (verified in UAT, TC-07).
* Good, because every attempt is stored centrally and feeds the tutor dashboard.
* Bad, because each answer needs a network round trip. Acceptable: one small request per question.

### Confirmation

TC-07: the questions sent to the browser contain no correct-option field.
