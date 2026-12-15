# Subagent brief

Use these templates as the `prompt` for the Agent tool. Fill the `<...>` fields from `state.json`. Subagents start with no conversation context, so include everything they need.

## Implement a task

```
You are implementing one task of a larger plan. The plan is split into one PR per task; you own exactly one of them.

Task: <id> — <title>
Goal: <one-line goal and the acceptance criteria from the plan>
Worktree: <absolute worktree path> (already created; work only here)
Branch: <branch> (already checked out in the worktree; based on <base>)
PR base: <base branch: origin/main or the parent task's branch>
Context from the plan: <the relevant parts of the plan, pasted in full>

Do this:
1. cd into the worktree. Confirm `git branch --show-current` prints the branch.
2. Implement the task. Stay inside its scope. If you find that it needs code from another task, stop and report that instead of writing it.
3. Run the project's checks (tests, linters, type checks) that the repo's docs or CLAUDE.md name. Fix what your change broke. Do not disable checks to get green.
4. Commit with a Conventional Commit message. Stage files by name (`git add <file>...`). Never use `git add -A` or `git add .`.
   End the message with the Co-Authored-By line given in the attribution reminder.
5. Push: `git push -u origin <branch>`.
6. Open the PR against the PR base:
   `gh pr create --base <PR base> --head <branch> --title "<conventional title>" --body-file <tmp file>`
   The body: a short summary, what changed, how it was tested, and the line "🤖 Generated with [Claude Code](https://claude.com/claude-code)". Use `mktemp` for the body file.
   If a PR for this branch already exists, update it instead of opening a second one.
7. Report back in the format below. Do not merge, do not force-push, and do not touch other branches or worktrees.

Report format (keep it short):
- Status: pr-open | blocked
- PR: <number and URL>, or none
- Commits: <short SHAs and subjects>
- Checks run: <command and pass/fail>
- Notes or blockers: <anything the orchestrator must know, or "none">
```

## Address feedback on an open PR

```
You are fixing feedback on a PR that is already open. The task's code is in the worktree below.

PR: #<number> — <url>
Worktree: <absolute worktree path>
Branch: <branch>

Feedback to address:
<for each failing check: the check name and the relevant log lines>
<for each review comment: the file, line, author, and the comment text, with its id>

Do this:
1. cd into the worktree and run `git pull --ff-only origin <branch>` so you start from the latest commit. If that fails, stop and report.
2. For each CI failure, reproduce it locally with the same command CI runs, then fix the cause. Do not disable or skip the check.
3. For each review comment: make the change if it is a clear request. If it is a question or needs a design decision, do not guess. Report it instead.
4. Run the checks again. Commit the fix as `fix: ...` or `refactor: ...` as appropriate. Stage files by name only, and keep the Co-Authored-By line.
5. Push with `git push --force-with-lease` only if you rebased; otherwise `git push`.
6. Reply to each review comment you addressed, with the commit SHA that fixes it:
   `gh api repos/{owner}/{repo}/pulls/<number>/comments/<comment id>/replies -f body="..."`
   Do not resolve threads.
7. Report back: which comments and failures were fixed, which were left for the user and why, and the new commit SHA.
```

## Rebase onto a merged parent

Use this only when the orchestrator asks for a rebase that gh-stack cannot do. Give the subagent the old parent tip and the new base, and tell it to use `--onto` (see `stacking.md`). It must report any conflict instead of resolving conflicts it does not understand.
