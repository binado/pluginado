# CI policy

Decide whether a task PR may merge. Classify every failing check into one of four buckets, using
the check logs (`gh pr checks <n>`, `gh run view <run-id> --log-failed`).

| Bucket | Examples | May merge? |
| --- | --- | --- |
| **Hygiene** | formatter, linter, spelling, commit or PR title lint | **Never** while red. The operative fixes it. |
| **Within level** | a failure the task's validation level requires to pass (build for `compiles`, tests for `tests-pass` and `full`) | **Never** while red. The operative fixes it. |
| **Intermediate state** | tests or build broken by a state that a named later task changes | Only as the run policy allows (below), and logged in the ledger. |
| **Foreign** | flaky test, infrastructure outage, a failure already present on `M` | Re-run once (`gh run rerun <id> --failed`). If it persists, ask the user. |

A failure counts as **intermediate state** only if you can name the later task that fixes it and
point at the part of that task (scope or acceptance criteria) that does so. "Probably fixed later"
is not enough. If no task covers it, it is a design or breakdown gap: escalate to the user.

Never treat these as intermediate state: security or secret scans, failures in a `full` task,
anything in the final wave.

## Run policy for intermediate-state failures

- **Never**: do not merge. Ask the operative to make the check pass, even if that means a temporary
  change the next task undoes, or ask the user to restructure the tasks.
- **Orchestrator judges**: merge when every failure is intermediate state, and add a ledger row for
  each failing check.
- **Ask each time**: ask with `AskUserQuestion` (Claude Code) or `request_user_input` (Codex),
  showing the failing checks, the bucket you put each
  one in, and the task expected to fix it. Merge only on approval, and add the ledger rows.

## Ledger

Every merge with a red check adds one row per failing check to the epic's red-merge ledger, and the
task's status becomes `merged-on-red`. When a later task's PR goes green on that check, note
"paid by T0x" in the row. `heist-debrief` checks every row.
