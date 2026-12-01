---
status: accepted
date: 2026-11-25
decision-makers: Business Analyst
---

# ADR-0002 Store live data as JSON documents in one key-value table

## Context and Problem Statement

Live data (attempts, lessons, grades, submissions, flashcard progress) changes shape often while the product is young, and there is one maintainer on a free database tier. How should live data be stored?

## Considered Options

* Fully normalised relational schema with row-level security (designed first, in the initial migration: programmes, students, units, sets, attempts, lessons, month locks…)
* JSON documents in one `app_kv` table (key → JSON), read and written only by the server
* Files on the server's disk

## Decision Outcome

Chosen option: "JSON documents in one key-value table", because the schema can evolve without migrations, the volume is small (a handful of students), and serverless functions have no persistent disk.

### Consequences

* Good, because adding a field needs no migration.
* Good, because backup and restore are simple: dump every key nightly, restore by key.
* Bad, because every write replaces a whole document, so a failed read that returned "empty" could wipe real data on the next write. **Mitigation:** a failed or timed-out read raises an error instead of returning a default, failed reads are never cached, writes that would shrink a document unexpectedly are refused (NFR-06), and an automated test in the quality gate covers these rules.
* Bad, because documents such as attempts grow over time. **Mitigation:** monthly archiving is on the backlog.
