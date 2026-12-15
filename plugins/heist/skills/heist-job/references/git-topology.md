# Git topology

Who owns what: the **orchestrator** owns the merge target, stacks, merges and rebases. An
**operative** owns the commits on its own task branch and opens that branch's PR.

## Names

- Merge target `M`: the integration branch `heist/<slug>`, or the default branch.
- Task branch: `heist/<slug>/T03-<task-slug>`.
- PR title: Conventional Commits, scoped to the area changed, with the task ID:
  `feat(client): add refresh token store (T03)`. The squash commit reuses it.
- PR body: the task's goal, `Closes #<task issue>` (GitHub) or the Linear ID, and a link to the epic.

## Integration branch

When the run policy says so, create it once from the up-to-date default branch and push it:

```sh
git fetch origin
git push origin origin/<default>:refs/heads/heist/<slug>
```

Every task PR targets it (or a stack parent). Nothing reaches the default branch until
`heist-debrief` opens the final PR, so intermediate breakage never lands there.

## When a task is ready

A task is **ready** when every dependency is `merged` or `merged-on-red`, **or** when it is the next
link in a chain and its single dependency has been pushed (status `pr-open`). The second case is
stacking: the task starts before its parent merges.

| Case | Branch from | PR base |
| --- | --- | --- |
| All dependencies merged | `origin/M` | `M` |
| Next link in a chain, parent not merged | parent's task branch | parent's task branch |

Fan-in tasks (two or more dependencies) are never stacked; they wait until all dependencies merge.

## Stacking a chain

Worktrees share the repository's refs, so branches pushed by operatives are visible to the
orchestrator. Once two or more links of a chain have branches, adopt them as a stack, bottom first:

```sh
gh stack init --base <M> <T01-branch> <T03-branch> [<T05-branch> ...]
gh stack sync
gh stack view --json   # confirm each layer shows its PR
```

Add later links with `gh stack add <branch>` while on the current top. Load the `gh-stack` skill if
it is available, and use only non-interactive `gh stack` commands.

A branch cannot be checked out in two worktrees at once. Run `gh stack rebase` or `gh stack sync`
only when no operative still has a branch of that stack checked out; otherwise wait for it to finish.

## Merging

Merge with squash, in dependency order:

- Single PR: `gh pr merge <n> --squash --delete-branch`.
- Stack: `gh stack merge <top-pr> --yes --squash` merges that PR and every unmerged PR below it,
  then `gh stack sync --prune`.

After each merge, rebase what was built on it: `gh stack sync` for stacks, or for a manual child
`git rebase --onto origin/M <old-parent-tip> <child>` followed by `git push --force-with-lease`.

Never pass `--admin` to bypass branch protection unless the user approves that specific merge.
Never push directly to the default branch.

## Cleanup

Delete merged task branches and remove operative worktrees once their task is merged. Leave the
integration branch for `heist-debrief`.
