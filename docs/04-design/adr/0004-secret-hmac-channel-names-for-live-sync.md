---
status: accepted
date: 2026-11-29
decision-makers: Business Analyst
---

# ADR-0004 Use secret HMAC channel names for live sync

## Context and Problem Statement

The live classroom uses a realtime broadcast service with a public key. The channel was named after the student's id (for example `live-class-stu-…`), which can be guessed. Anyone who guessed it could watch the tutor's screen or draw on a student's board (DEF-02). How do we make a channel private without adding accounts on the realtime service?

## Considered Options

* Realtime authorisation with per-user tokens and row-level policies
* Channel name derived on the server: HMAC(server secret, student id), 128 bits, given only to the tutor page and to that student's page
* Keep guessable names

## Decision Outcome

Chosen option: "HMAC-derived channel name", because it closes the hole with a few lines of server code and no new infrastructure. The name is unguessable and never shown to other students.

### Consequences

* Good, because only the signed-in tutor and the right student receive the channel name.
* Bad, because anyone who obtains a name can join until the server secret rotates. Acceptable for this risk level and documented.

### Confirmation

Audit retest on 29 Nov 2026: the student page carries a 32-character key, and the old name pattern is gone.
