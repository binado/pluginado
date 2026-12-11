# Stacking: from a DAG to PRs

Read this before creating branches, and again before a rebase.

## Why the DAG is not always a stack

A gh-stack stack is strictly linear: each branch has one parent and at most one child. A task graph can fan out (two tasks depend on the same parent) or join (one task depends on two). Map it like this:

| Shape in the plan | How to open it |
|---|---|
| A chain: A -> B -> C | One gh-stack stack, `main <- A <- B <- C`. |
| A fan-out: A -> B and A -> C | The first child continues A's stack. Each other child is a plain PR opened with `gh pr create --base <A's branch>`, outside the stack. Tell the user. |
| A join: A and B -> C | Wait until both A and B have merged to main, then base C on main. Do not merge two branches together, because C's PR would then show A's and B's changes. Tell the user about the wait, and offer to split C instead. |
| Independent tasks | Separate stacks, each rooted on main. They can run in parallel. |

If a plain PR's parent merges, treat it as a stacked PR for step 7 of the skill: rebase it with `--onto`, and retarget its base.

## Creating the stack before the code

Create the stack's branches first, so the layering is recorded before any work begins:

```sh
gh stack init <bottom-branch>        # from main
gh stack add <next-branch>           # each further layer, branched from the one below
git checkout <branch the main checkout was on before>
```

Run `gh stack init --help` and `gh stack add --help` first. Use only the flags they list for non-interactive use. Return the main checkout to the branch it was on, then create each task's worktree from its stack branch with `git worktree add`. A subagent works only in its own worktree.

## Opening the PRs

Subagents push their branch and open their PR with `gh pr create --base <parent branch>`, as the brief says. After all the PRs exist, run `gh stack submit --auto --remote origin` from the main checkout so gh-stack links them into the stack. Confirm the result with `gh stack view --json`. If `submit` does not pick up PRs that already exist, fix the bases with `gh pr edit <n> --base <parent>` and report what you did.

## Rebasing after a squash merge

A squash merge makes one new commit on main that matches the content of the branch but not its commits. A plain `git rebase origin/main` replays the old commits, so it conflicts or duplicates work. Rebase with `--onto` instead.

Find the old parent tip first. This is the commit the child branch was based on, which is the parent's last commit before the merge:

```sh
old_base=$(git merge-base <child-branch> <parent-branch>)
git fetch origin main
git rebase --onto origin/main "$old_base" <child-branch>
git push --force-with-lease origin <child-branch>
gh pr edit <child-pr> --base main      # when the parent's branch is not deleted
```

For a stacked branch, `gh stack sync --remote origin` does the same across the whole stack. Use the manual form only if sync reports a divergence or fails. Stop on any conflict in the rebase and report it. Do not guess how to resolve it.

Use `git rebase --abort` if the rebase cannot be completed, then report the failure.

## Why the base must be fixed

Branches are not deleted on merge (the skill never passes `--delete-branch`), so GitHub does not retarget a downstream PR to main on its own. Its base still points at the merged branch, which shows a confusing diff. Check `gh pr view <n> --json baseRefName` after each merge and retarget it.
