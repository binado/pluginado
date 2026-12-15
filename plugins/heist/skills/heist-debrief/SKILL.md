---
name: heist-debrief
description: Final validation of a completed heist. Audit the whole merged feature against its design doc and tasks, check that the red-merge ledger is paid, hunt leftovers from intermediate states, review code quality, require full CI to pass, then report and open the final PR to the default branch. Last stage of a heist (plan → crew → job → debrief). Use when the user wants to validate, audit, debrief or finish a heist epic, or runs /heist-debrief.
argument-hint: "https://github.com/owner/repo/issues/42"
disable-model-invocation: true
---

Validate the finished feature as a whole, in a fresh session with no memory of how it was built.
The question is not "is each PR fine?" but "is the feature that landed the one that was designed?".

Read [artifacts.md](../../references/artifacts.md) and [backends.md](../../references/backends.md)
(at the plugin root) before starting.

## Workflow

1. **Load** the epic, the design doc (including amendments) and every task from the arguments.
   If any task is not `merged`, `merged-on-red` or `dropped`, stop and point the user back to
   `heist-job`.
2. **Get the diff.**
   - Integration branch: `git fetch origin` and diff `origin/<default>...origin/heist/<slug>`.
   - Default branch target: diff from the parent of the first task's squash commit to the last's.
   Check out the feature's final state in a worktree so checks run on exactly that code.
3. **Run full CI locally and remotely.** Run every format, lint, build and test command the repo
   has. With an integration branch, open the final PR as a draft now
   (`gh pr create --draft --base <default> --head heist/<slug>`) so remote CI runs on it.
4. **Audit in parallel.** Spawn these together:
   - `heist:heist-auditor` with the design doc, the epic, the task list and the diff range. It
     checks conformance to the design, the ledger and intermediate-state leftovers. On a host
     with no such agent type, spawn a general subagent with the plugin's
     `agents/heist-auditor.md` as its instructions instead.
   - Quality lenses over the same diff: the `pr-review-toolkit` agents (code, tests, silent
     failures, types, comments, simplification) or the `review-pr` skill, whichever is available.
     If neither is, review those aspects yourself.
5. **Consolidate.** Merge the findings, drop duplicates, and rank them: `blocker` (design violated,
   ledger unpaid, CI red, behaviour missing), `major`, `minor`. Write the report from
   [DEBRIEF_TEMPLATE.md](assets/DEBRIEF_TEMPLATE.md).
6. **Triage with the user.** Show the report. For each blocker and major finding, ask with
   `AskUserQuestion` (Claude Code) or `request_user_input` (Codex): fix now (here, on the
   integration branch, via a small PR), add as follow-up
   tasks for another `heist-job` run, or accept (with a reason, recorded in the report). Group
   similar findings so the user answers a handful of questions, not dozens.
7. **Fix or extend.** Apply "fix now" items through normal PRs into the merge target. For
   "follow-up task" items, append tasks to the epic with the next free IDs, and stop here: the user
   runs `heist-job` again, then the debrief.
8. **Publish** the report to the backend (`.heist/<slug>/debrief.md`, or a comment on the epic) and
   set the verdict in the epic.
9. **Land it.** With an integration branch and no open blockers, mark the final PR ready
   (`gh pr ready`) and ask the user how to merge it into the default branch: merge commit
   (Recommended: keeps one commit per task) or squash (one commit for the feature). Merge only
   after they answer. Then close the epic and its task issues if still open.

## Notes

- Judge the feature, not the history: a temporary hack that a later task removed is fine; one that
  survived is a finding.
- Every red-merge ledger row must now be green or have an accepted explanation.
- Never merge into the default branch without the user's explicit go-ahead in this session.
