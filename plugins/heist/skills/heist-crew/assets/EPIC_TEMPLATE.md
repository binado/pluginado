---

# Heist: tasks and run

## Atomic feature

> **Atomic feature.** This task is one step of a feature that lands as a whole: every task PR is
> merged within the same run, and only the final state has to be correct. Intermediate states may
> leave code unused, tests failing or behaviour incomplete when a later task changes it. Do not add
> shims, compatibility layers, feature flags or tests for states that a later task replaces. Do only
> the validation this task's **validation level** asks for; full validation happens in the tasks
> marked `full` and in the debrief.

## Tasks

| ID | Task | Depends on | Wave | Validation | Status | PR |
| --- | --- | --- | --- | --- | --- | --- |
| T01 | <link> | — | 1 | `compiles` | todo | |

## Dependency graph

```mermaid
graph LR
  T01 --> T03
  T02 --> T03
```

## Waves and chains

| Wave | Tasks | Parallel |
| --- | --- | --- |
| 1 | T01, T02 | yes |

Chains (stackable): <T01 → T03 → T05 | none>

## Run policy

_Set by `heist-job` at the start of the run._

- Merge target: <integration branch `heist/<slug>` | default branch>
- Review rounds: <after every wave | none>
- Merge on red: <never | orchestrator judges | ask each time>

## Red-merge ledger

| Task | PR | Failing checks | Why acceptable | Expected fixed by |
| --- | --- | --- | --- | --- |

## Progress log

- <YYYY-MM-DD> Breakdown published.
