# Heist artifacts

Every stage of a heist reads and writes the same four artifacts. Their structure is fixed, so a
backend (see [backends.md](backends.md)) only decides *where* they live, never *what* they contain.

| Artifact | Written by | Read by | Purpose |
| --- | --- | --- | --- |
| Design doc | `heist-plan` | everyone | Single source of truth: every decision an implementer needs. |
| Epic | `heist-crew` (created), `heist-job` (progress), `heist-debrief` (verdict) | everyone | Task list, dependency graph, waves, run policy, red-merge ledger, progress. |
| Task | `heist-crew` | `heist-operative`, `heist-job` | One PR-sized unit of work. |
| Debrief report | `heist-debrief` | user | Final audit of the whole feature. |

On GitHub and Linear the design doc **is** the epic's body (one issue), with the epic sections
appended below it by `heist-crew`. Locally they are separate files.

## Identifiers

- **Feature slug**: kebab-case, 2–5 words, e.g. `token-refresh`. Chosen in `heist-plan`, reused for
  the local folder, the integration branch (`heist/<slug>`) and task branches
  (`heist/<slug>/T03-<task-slug>`).
- **Task ID**: `T01`, `T02`, … in topological order. IDs never change once published; a task added
  later takes the next free number.
- **Design section anchors**: tasks cite design sections by their heading, e.g. `§ Public API`.

## The atomic-feature contract

This paragraph is copied verbatim into the epic and into every task. It is what keeps implementers
from over-engineering intermediate states:

> **Atomic feature.** This task is one step of a feature that lands as a whole: every task PR is
> merged within the same run, and only the final state has to be correct. Intermediate states may
> leave code unused, tests failing or behaviour incomplete when a later task changes it. Do not add
> shims, compatibility layers, feature flags or tests for states that a later task replaces. Do only
> the validation this task's **validation level** asks for; full validation happens in the tasks
> marked `full` and in the debrief.

## Validation levels

Each task has exactly one:

| Level | Meaning |
| --- | --- |
| `none` | Formatting and linting only. Build and tests may fail. |
| `compiles` | Formatting, linting and build/type-check pass. Tests may fail. |
| `tests-pass` | Everything above, and the existing test suite passes. |
| `full` | Everything above, plus new tests that cover this task's acceptance criteria and the behaviour of the feature so far. |

Formatting and linting must pass at every level.

## Task status

The epic tracks each task as one of: `todo`, `in-progress`, `pr-open`, `merged`, `merged-on-red`,
`blocked`, `dropped`. `merged-on-red` tasks must have a red-merge ledger entry.

## Red-merge ledger

A table in the epic, appended by `heist-job` every time it merges a PR with failing checks:

| Task | PR | Failing checks | Why acceptable | Expected fixed by |
| --- | --- | --- | --- | --- |
| T02 | #41 | `test (ubuntu)` | `parse` callers move in T04 | T04 |

`heist-debrief` treats every row as debt to verify as paid.

## Amendments

When a design gap is found after publishing, the decision goes in the design doc's **Decision log**
with an `Amendment` tag, the date and the task that surfaced it. Never edit an earlier decision in
place; add a new entry that supersedes it.
