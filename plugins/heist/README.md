# heist

Plan, break down, orchestrate and debrief a feature built as one atomic job of stacked PRs.

## Installation

```
/plugin install heist --marketplace binado/pluginado
```

## The job

A heist builds a feature as **one atomic job**: a design that leaves no decision open, a crew of
PR-sized tasks with an explicit dependency graph, parallel operatives in worktrees shipping stacked
PRs, and a final debrief of the whole thing. Every task PR merges within the same run, so
intermediate states may be broken; only the final state is validated in full.

```
/heist-plan  →  design doc        (interactive, same session)
/heist-crew  →  epic + tasks      (same or fresh session)
/heist-job   →  merged task PRs   (fresh session, orchestrator)
/heist-debrief → audit + final PR (fresh session)
```

Artifacts are published where you choose: local markdown (`.heist/<slug>/`), GitHub issues
(epic + sub-issues with "blocked by" relations), or Linear (via its MCP connector).

## Skills

| Skill | Description |
| --- | --- |
| [heist-plan](skills/heist-plan/SKILL.md) | Design a feature through a question-driven interview and publish a design doc that leaves no decision open. |
| [heist-crew](skills/heist-crew/SKILL.md) | Review a design doc's brittle points with the user, then break it into PR-sized tasks with a dependency graph and waves, and publish them under an epic. |
| [heist-job](skills/heist-job/SKILL.md) | Orchestrate operatives in worktrees to implement, PR (stacked), CI-watch and squash-merge every task. |
| [heist-debrief](skills/heist-debrief/SKILL.md) | Audit the merged feature against its design, ledger and quality lenses, then open the final PR. |

## Agents

| Agent | Role |
| --- | --- |
| [heist-operative](agents/heist-operative.md) | Implements one task in a worktree, opens its PR, watches CI, reports in a fixed format. |
| [heist-auditor](agents/heist-auditor.md) | Read-only audit of the final feature against the design doc, acceptance criteria and red-merge ledger. |

## Requirements

`gh` (with the [`gh-stack`](https://github.com/github/gh-stack) extension for stacked PRs), and the
Linear MCP connector if you use the Linear backend.
