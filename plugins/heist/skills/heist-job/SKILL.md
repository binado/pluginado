---
name: heist-job
description: Orchestrate a broken-down heist epic. Spawn heist-operative subagents in worktrees to implement ready tasks in parallel, open (stacked) PRs, watch CI, run optional review rounds, and squash-merge wave after wave until every task is merged. Third stage of a heist (plan → crew → job → debrief). Use when the user wants to run, execute, orchestrate or implement a heist epic, or runs /heist-job.
argument-hint: "https://github.com/owner/repo/issues/42"
disable-model-invocation: true
---

Run the job: drive every task of a heist epic from `todo` to `merged`. You coordinate, and you do
not write feature code yourself. Operatives write the code; you own git topology, CI judgement,
merges and the epic's progress.

Read before starting:
- [artifacts.md](../../references/artifacts.md) and [backends.md](../../references/backends.md)
  at the plugin root.
- [git-topology.md](references/git-topology.md) and [ci-policy.md](references/ci-policy.md) in this
  skill's directory.

## Workflow

1. **Load the epic** from the arguments: a path, a GitHub issue or a Linear issue. Read the design
   doc, the epic and every task. Rebuild the dependency graph and the chains.
2. **Reconcile state.** Compare the epic's status table with reality: task branches
   (`git branch -r --list 'origin/heist/<slug>/*'`), PRs (`gh pr list --state all --search
   "head:heist/<slug>/"`) and stacks (`gh stack view --json`). Fix the table where it is stale.
   This makes the run resumable from a fresh session.
3. **Set the run policy.** If the epic's Run policy section is unset, ask with
   `AskUserQuestion` (Claude Code) or `request_user_input` (Codex), in calls of at most
   three questions:
   - **Merge target:** integration branch `heist/<slug>` (Recommended: the default branch never
     sees intermediate states) or the default branch.
   - **Review rounds:** none (continuous flow), agent review after each wave, or agent review plus
     user approval after each wave.
   - **Merge on red:** never, orchestrator judges (Recommended), or ask each time. Hygiene checks
     must always pass.
   - **Parallelism:** maximum number of operatives at once (default 4).

   Record the answers in the epic and create the integration branch if chosen.
4. **Learn the checks once.** Find the repo's format, lint, build and test commands from CI
   workflows, `justfile`, `Makefile`, package manifests and CLAUDE.md/AGENTS.md. Pass them in every
   brief so operatives do not each rediscover them.
5. **Dispatch the ready tasks** (see git-topology.md for readiness), up to the parallelism limit.
   For each one, spawn the `heist-operative` agent (`heist:heist-operative`) with
   `isolation: "worktree"`, in the background, with this brief. On a host with no
   such agent type (Codex plugins cannot bundle agents), spawn a general
   subagent instead and give it the plugin's `agents/heist-operative.md` as its
   instructions, then this brief:
   - the task's full text and reference, and the design doc's reference (full text for the local
     backend)
   - the branch name, the branch to start from, and the PR base
   - the validation level and the check commands
   - the backend's PR-body conventions (`Closes #n`, Linear ID, epic link)

   Set the task to `in-progress` in the epic.
6. **Handle reports** as operatives finish. Each ends with a report in the format of the agent's
   instructions:
   - `pr-open` with green or explained-red CI: set `pr-open`, record the PR, and dispatch anything
     that is now ready through stacking.
   - `blocked` on a design gap: ask the user with `AskUserQuestion` (Claude Code) or
     `request_user_input` (Codex), record the answer as an
     amendment in the design doc's decision log, then resume the operative with `SendMessage`
     carrying the decision.
   - `failed`: read the reason, then resume the operative with guidance, re-dispatch, or escalate.
   - When chain links have branches, adopt them as a stack (git-topology.md).
7. **Review round** (if the policy asks for one), once every PR of the wave is `pr-open`. Review each
   PR against its task and the design. Use the `pr-review-toolkit` agents or the `review-pr` skill
   if available. Keep findings proportionate to the validation level, and do not ask for tests in
   a `none` task. Send findings to the PR's operative with `SendMessage`. With "plus user
   approval", show a summary per PR and wait for the user.
8. **Merge.** For each PR whose dependencies are merged, apply [ci-policy.md](references/ci-policy.md),
   then squash-merge as git-topology.md describes. Update the task status, the ledger and the
   progress log, then rebase anything that sat on top. Without review rounds, merging and
   dispatching overlap continuously; with them, finish the wave first.
9. **Repeat** steps 5–8 until every task is `merged`, `merged-on-red` or `dropped`.
10. **Wrap up.** Confirm that the merge target builds, clean up merged branches and worktrees, and
    post a summary to the epic: tasks, PRs, ledger rows still unpaid, amendments. Tell the user to
    run `/heist-debrief <epic reference>` in a fresh session.

## Notes

- Keep the epic current after every state change. It is the only memory a later session has.
- Never decide a design question yourself. Design gaps always go to the user and the decision log.
- An operative that has finished stays addressable with `SendMessage`. Prefer resuming it for CI or
  review fixes over spawning a new one, since it already has the context.
- If a task turns out to be mis-scoped (too big, or needing an unlisted dependency), pause the
  dependents and ask the user whether to split it, add an edge, or amend the task.
