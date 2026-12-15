# Heist backends

Where the artifacts in [artifacts.md](artifacts.md) live. The user picks a backend in `heist-plan`;
later stages detect it from the reference they are given (a path, a GitHub issue URL or number, or a
Linear issue ID or URL). If a stage cannot tell, ask.

Write long bodies to a temporary file (`mktemp`) and pass the file, never inline shell strings.

## Local markdown

```
.heist/<slug>/
├── design.md       # design doc
├── epic.md         # epic sections (tasks, graph, waves, policy, ledger, progress)
├── tasks/T01-<task-slug>.md
└── debrief.md
```

- Create the folder at the repo root. Ask the user once whether `.heist/` should be committed or
  gitignored, and act on the answer.
- Task references are relative links, e.g. `[T03](tasks/T03-wire-client.md)`.
- Operatives in worktrees cannot see uncommitted files in the main checkout. When the local backend
  is used, `heist-job` passes the **full text** of the task and the design doc in each brief, or
  commits `.heist/<slug>/` to the integration branch first.

## GitHub issues

Uses the `gh` CLI. Add `--repo owner/name` when the current directory is not the target repo.

- **Epic**: one issue, title `[heist] <Feature title>`, label `heist`, body = design doc followed by
  the epic sections. Create the label with `gh label create heist` if missing.
- **Tasks**: one issue each, title `[<slug> T03] <Task title>`, labels `heist` and `heist:<slug>`.
- **Sub-issues**: attach each task to the epic. The API takes the task's numeric **id**, not its
  number:

  ```sh
  id=$(gh api repos/{owner}/{repo}/issues/<task-number> --jq .id)
  gh api -X POST repos/{owner}/{repo}/issues/<epic-number>/sub_issues -F sub_issue_id="$id"
  ```

- **Dependencies**: record each `depends_on` edge as a "blocked by" relation:

  ```sh
  id=$(gh api repos/{owner}/{repo}/issues/<blocker-number> --jq .id)
  gh api -X POST repos/{owner}/{repo}/issues/<task-number>/dependencies/blocked_by -F issue_id="$id"
  ```

  If either endpoint is unavailable (older GitHub Enterprise, missing permissions), tell the user and
  rely on the task list and Mermaid graph in the epic body instead. The epic body is always the
  authoritative record; the relations are a convenience.
- **Updates**: edit with `gh issue edit <n> --body-file <file>`. Read the current body first
  (`gh issue view <n> --json body --jq .body`) and change only the sections you own.
- **Progress comments**: use `gh issue comment` for events (wave merged, amendment, escalation), and
  keep the epic body's progress table current.
- **Closing**: PRs close their task issue with `Closes #<n>` in the PR body. The epic is closed by
  `heist-debrief` after the user accepts the verdict.

## Linear

Uses the Linear MCP server's tools (`mcp__*linear*__*`). If none are connected, tell the user the
Linear connector is unavailable and offer the local or GitHub backend instead; do not fall back
silently.

- Ask which team (and optionally project) to use; list them with the MCP tools if needed.
- **Epic**: one issue, title `[heist] <Feature title>`, label `heist`, description = design doc
  followed by the epic sections.
- **Tasks**: one issue each, created with the epic as **parent** (sub-issues).
- **Dependencies**: create a "blocks" relation from each prerequisite to its dependent task.
- **Updates**: update the epic's description in place; post events as comments.
- PR bodies reference the Linear issue identifier (e.g. `ENG-123`) so Linear links them.
