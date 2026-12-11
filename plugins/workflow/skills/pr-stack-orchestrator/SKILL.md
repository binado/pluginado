---
name: pr-stack-orchestrator
description: Turn an agreed implementation plan into a dependency-ordered set of PRs, implement each task in its own git worktree with subagents, open the PRs as a GitHub stack with gh-stack, then drive them through review, CI fixes, squash-merge and rebase until main has all of it. Use when the user wants to orchestrate, split, or ship a plan as a series of PRs, asks for a PR stack, stacked PRs, or dependent PRs, wants subagents implementing tasks in worktrees, or says "ship this plan", "break this into PRs", "run the PR pipeline", or "orchestrate the PRs".
argument-hint: "Orchestrate the caching plan we just discussed."
disable-model-invocation: true
---

Turn an agreed plan into merged PRs. You are the orchestrator: you plan, delegate, watch, and merge. Subagents write the code. The user decides when reviews happen and when a PR may merge.

Read [references/subagent-brief.md](references/subagent-brief.md) before spawning any subagent and [references/stacking.md](references/stacking.md) before creating any branch or stack. Both files are short and hold the details this file points to.

## State

Keep the run's state in `<repo root>/.pr-stack/<slug>/state.json`, where `<slug>` is a short kebab-case name for the plan. Write it after every change to a task so a fresh session can resume. Each task records `id`, `title`, `deps`, `branch`, `worktree`, `pr` (number and URL), `status`, and `notes`. If `.pr-stack/` is not gitignored, tell the user and offer to add it, editing `.gitignore` only if they agree.

Valid statuses are `planned`, `implementing`, `pr-open`, `in-review`, `changes-requested`, `ready`, `merged`, and `blocked`.

## Workflow

### 1. Digest the plan into tasks

Use the conversation's plan. If it is too vague to split, ask the user the one question that unblocks you. Break it into tasks where **each task becomes one PR**:

- Each PR should be reviewable on its own and leave main working after it merges. Split along seams: schema before API, API before UI, refactor before feature.
- Give every task a conventional-commit style title (`feat(cache): add LRU eviction`) and a one-line goal.
- Write the `deps` list. A task depends on another only when it needs that task's code to compile or pass tests.

Show the user the task list and dependency graph as a short table, and ask them to confirm or correct it. This is the cheapest point to change the split, so do it before anything is pushed.

### 2. Plan the graph and the worktrees

Read [references/stacking.md](references/stacking.md). In short: linear chains become gh-stack stacks, fan-out becomes plain PRs based on the parent branch, and a task with several dependencies waits until they have merged to main. Note the layout in `state.json`.

Create one worktree per task, outside the main checkout, so subagents never touch the user's working tree:

```sh
git worktree add -b <branch> <repo-parent>/<repo>-worktrees/<slug>/<task-id> <base>
```

`<base>` is `origin/main` for tasks with no open dependency, or the parent task's branch for stacked tasks. Branch names follow `<type>/<slug>-<task-id>`, for example `feat/cache-lru-t2`.

Where gh-stack is used, create the stack's branches first with `gh stack init` and `gh stack add` (run `gh stack <command> --help` to confirm the non-interactive flags), so the layering is recorded before any code is written. Then return the main checkout to its previous branch. Use `git worktree add` for the worktrees after that.

### 3. Implement with subagents

Launch every task whose dependencies are all satisfied in the same turn, so independent tasks run in parallel. Spawn each with the Agent tool, using the brief in [references/subagent-brief.md](references/subagent-brief.md) and the task's worktree path. Do not use the Agent tool's `isolation: "worktree"`: it cannot base a worktree on a dependency's branch.

A dependent task starts once its parent's PR is open, because its branch is based on the parent's branch. Record `implementing` when you spawn, and `pr-open` when the subagent reports a PR URL. Save the subagent's report to `state.json` as soon as it arrives.

If a subagent reports that its task is blocked, or that the plan looks wrong, stop that branch, record `blocked` with the reason, and tell the user. Do not let a subagent change the plan on its own.

### 4. Ask for external reviews

Once the PRs exist, ask the user:

- Which PRs they want reviewed externally, and by whom (people, bots, or tools).
- How to trigger each review: a comment to post, a label to add, or nothing because the reviewer watches automatically.

Trigger a review only with the instructions the user gives. Record the answer in `state.json`. If the user has no external reviews, record that, and remember that each PR still needs the user's green light before merge.

### 5. Watch for feedback and failures

Check the open PRs periodically. For each PR, read:

- CI: `gh pr checks <n>` and `gh pr view <n> --json statusCheckRollup,mergeStateStatus`.
- Reviews and comments: `gh pr view <n> --json reviews,comments` and `gh api repos/{owner}/{repo}/pulls/<n>/comments`.

Wait between checks with a long delay, such as 20 to 30 minutes, and do not poll in a tight loop. Whenever a PR has a red check or new actionable review comments, spawn a subagent into that task's existing worktree with the failure log or comment list, using the "address feedback" section of the brief. The subagent pushes a fix and replies to the comments it addressed. Do not resolve review threads unless the user asks. Record `changes-requested` while the fix is in progress and `in-review` again once the push lands.

Comments that are only questions, or that ask for a design decision, go to the user, not to a subagent.

### 6. Merge when all three conditions hold

A PR may merge only when all three are true:

1. Its review is complete. That means the external review the user asked for, or the user has said there is none.
2. CI is green on the latest commit.
3. The user has given the green light for that PR in this conversation.

Prefer merging the whole stack in one go. If every PR in the stack meets all three conditions and the user has approved all of them, merge the top PR and let gh-stack merge the rest, which lands the stack in one operation:

```sh
gh stack merge <top-pr> --yes --squash
```

`gh stack merge` is all-or-nothing: if any PR in the set cannot merge, none do, so a single blocked PR never leaves the stack half-merged.

If the stack cannot go in one go, because some PRs are still in review, failing, or not yet approved, merge only the bottom-most open PR, so the user's approval covers exactly what merges. Use a squash merge with a conventional-commit subject that ends in the PR number:

```sh
gh pr merge <n> --squash --subject "<type>: <summary> (#<n>)" --body "<bullets>"
```

Then repeat for the next PR once it meets the conditions. Do not use `gh stack merge` with a target that leaves unapproved PRs below it, because it merges every unmerged PR below the target too.

Do not pass `--delete-branch` unless the user asks.

Record `merged` in `state.json` for every PR that landed.

### 7. Rebase downstream and repeat

After a single-PR merge, update everything above it. After a whole-stack merge there is nothing left above to rebase, so skip this step. A squash merge creates a new commit on main, so a plain `git rebase main` would replay the merged commits. Rebase with `--onto` (see [references/stacking.md](references/stacking.md)). Where gh-stack is used, `gh stack sync --remote origin` does this for the whole stack. Then check that each downstream PR's base is `main` or its current parent branch, retargeting it with `gh pr edit <n> --base <branch>` if not.

Rebasing rewrites the branch, so push with `--force-with-lease`. Only task branches are rewritten, never main.

Go back to step 5 for the next PR, and repeat until every task is `merged`.

### 8. Finish

When every task is merged:

1. In the main checkout, run `git checkout main && git pull --ff-only origin main`.
2. Remove the task worktrees with `git worktree remove <path>` and delete local task branches that are merged. Ask before deleting any branch that has unmerged work.
3. Tell the user that the plan is done and list the merged PRs with their links.

## Rules

- Never commit or push to `main`. Task branches only.
- Subagents stage files by name, never with `git add -A` or `git add .`, so unrelated files stay out of the PRs.
- Commits use Conventional Commits and end with the `Co-Authored-By` line from the session's attribution reminder. PR bodies end with the "Generated with Claude Code" line from the same reminder.
- Opening PRs for the plan is authorised by the user's request. Posting reviews, merging, and force-pushing anything other than task branches each need the user's go-ahead.
- Keep the plan's order. If a task turns out to need another task's code, change `deps` in `state.json` and tell the user before spawning anything.
- When something fails and the cause is unclear, report what you saw and what you tried. Do not retry blindly.

## Reporting

When you hand control back to the user, give a short status: each task with its status and PR link, what is waiting on the user (reviews to trigger, PRs to approve), and anything blocked. Keep it to a table plus a few lines.
