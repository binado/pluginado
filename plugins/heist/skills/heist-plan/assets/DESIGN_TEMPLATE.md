# <Feature title>

> Heist design doc · slug: `<slug>` · status: approved · <YYYY-MM-DD>

## Purpose

<The problem, who has it, and what changes for them when this lands. 3–6 sentences.>

## Goals

- <Observable outcome.>

## Non-goals

- <Tempting adjacent work that is explicitly out. Say why when it is not obvious.>

## Scope

<Modules, packages, services and files affected. What is created, changed and removed.>

## Public API and types

<Every new or changed public symbol, written as real code in the project's language: signatures,
type definitions, enums, config keys, CLI flags, endpoints, schemas. Mark breaking changes.>

```<lang>
```

## Invariants

- <Property that must always hold, and where it is enforced (type, constructor, check, test).>

## Behaviour

<Normal flow, then each edge case and what happens: empty input, concurrency, retries, timeouts,
ordering, partial failure.>

## Validation and errors

<What input is validated, where, and how. Each error type or case, when it is raised, and what the
caller sees. Logging and observability if relevant.>

## Data and migration

<Storage or format changes, migrations, backfills, and compatibility with existing data or callers.
Write "None" if not applicable.>

## Testing strategy

<What the final state must be tested with: unit, integration, property, end-to-end; key cases.
Intermediate tasks may skip tests; this section describes the finished feature.>

## Implementation notes

<Constraints and decisions on *how*: libraries to use or avoid, patterns to follow, existing code
to reuse, performance budgets.>

## Decision log

| # | Decision | Alternatives considered | Rationale |
| --- | --- | --- | --- |
| D1 | | | |

## Open questions

None.
