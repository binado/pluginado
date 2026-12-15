---
name: heist-crew
description: Break a published heist design doc into PR-sized tasks, derive their dependency graph and parallel waves, and publish them as task issues linked to an epic (local markdown, GitHub or Linear). Second stage of a heist (plan → crew → job → debrief). Use when the user wants to break down, split or plan tasks for a designed feature, or runs /heist-crew.
argument-hint: ".heist/token-refresh/design.md"
disable-model-invocation: true
---

Turn an approved design doc into a set of PR-sized tasks with an explicit dependency graph, so that
`heist-job` can run them wave by wave without asking anything.

Read [artifacts.md](../../references/artifacts.md) and [backends.md](../../references/backends.md)
(at the plugin root) before starting.

## Workflow

1. **Load the design.** Take the reference from the arguments or the conversation: a path, a GitHub
   issue, or a Linear issue. Detect the backend from it. If the design has open questions, stop and
   suggest finishing it with `heist-plan`.
2. **Study the codebase** in the areas the design's Scope names, so tasks name real files and
   modules.
3. **Draft the tasks.** Aim for PRs a reviewer can read in one sitting (roughly 100–400 changed lines;
   split by concern, not by line count). For each task fill
   [TASK_TEMPLATE.md](assets/TASK_TEMPLATE.md):
   - Cite the design sections it implements. Every decision the task needs must already be in the
     design; if one is not, ask the user and add it to the design's decision log as an amendment.
   - List files in scope, and out of scope when a neighbouring change is tempting.
   - Give a validation level (see artifacts.md). Default to `none` or `compiles` for structural
     steps, and put `tests-pass` and `full` on the tasks where the feature comes together. At least
     one task, normally the last in the graph, is `full`.
4. **Build the graph.**
   - `depends_on` means "needs this task's code to exist", not "is easier after". Fewer edges means
     more parallelism.
   - Check that the graph is acyclic and that no task is orphaned.
   - Number tasks in topological order and compute waves: wave 1 has no dependencies, wave *n* holds
     tasks whose dependencies are all in earlier waves.
   - Identify **chains**: maximal paths where each task has exactly one dependency and that
     dependency has exactly one dependent. Chains are what `heist-job` can stack with `gh stack`.
5. **Review with the user.** Show a table (ID, title, depends on, wave, validation level), the
   Mermaid graph and the chains. Ask for changes; iterate until approved.
6. **Publish** to the design's backend, following [backends.md](../../references/backends.md):
   create the task issues or files first, then link dependencies, then update the epic with the
   sections from [EPIC_TEMPLATE.md](assets/EPIC_TEMPLATE.md), using the real issue numbers or links.
7. **Report** the epic and task references, and tell the user to start the run with
   `/heist-job <epic reference>`, preferably in a fresh session.

## Notes

- Paste the atomic-feature contract from artifacts.md verbatim into the epic and every task.
- A task that only makes sense together with another is one task, not two with an edge.
- Do not create task issues until the user approves the breakdown.
