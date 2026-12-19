---
name: heist-crew
description: Review a published heist design doc's brittle points with the user, then break it into PR-sized tasks, derive their dependency graph and parallel waves, and publish them as task issues linked to an epic (local markdown, GitHub or Linear). Second stage of a heist (plan → crew → job → debrief). Use when the user wants to break down, split or plan tasks for a designed feature, or runs /heist-crew.
argument-hint: ".heist/token-refresh/design.md"
disable-model-invocation: true
---

Review an approved design doc with the user and agree its brittle points are settled, then turn
it into a set of PR-sized tasks with an explicit dependency graph, so that `heist-job` can run
them wave by wave without asking anything.

Read [artifacts.md](../../references/artifacts.md) and [backends.md](../../references/backends.md)
(at the plugin root) before starting.

## Workflow

1. **Load the design.** Take the reference from the arguments or the conversation: a path, a GitHub
   issue, or a Linear issue. Detect the backend from it. If the design has open questions, stop and
   suggest finishing it with `heist-plan`.
2. **Review the design with the user.** Before breaking anything down, read the design critically
   and discuss its brittle points: anywhere an implementer could still decide differently despite
   the doc (signatures, error behaviour, defaults), a risky assumption about existing code,
   ordering, concurrency, partial failure or migration, an invariant with no enforcement or test
   point named, or a scope seam that would resist a clean PR-sized split. Skim the code the Scope
   names to check those assumptions. Present each point as a question with the host's question tool
   (`AskUserQuestion` in Claude Code, `request_user_input` in Codex; in chat if neither is
   available), the recommended answer first. If you find none, say what you checked and ask anyway.
   Record agreed changes as amendments in the decision log (see artifacts.md); if the discussion
   reopens the design itself, stop and suggest `heist-plan`. **Do not draft tasks until the user
   agrees the design is sound and tells you to proceed.**
3. **Study the codebase** in the areas the design's Scope names, so tasks name real files and
   modules.
4. **Draft the tasks.** Aim for PRs a reviewer can read in one sitting (roughly 100–400 changed lines;
   split by concern, not by line count). For each task fill
   [TASK_TEMPLATE.md](assets/TASK_TEMPLATE.md):
   - Cite the design sections it implements. Every decision the task needs must already be in the
     design; if one is not, ask the user and add it to the design's decision log as an amendment.
   - List files in scope, and out of scope when a neighbouring change is tempting.
   - Give a validation level (see artifacts.md). Default to `none` or `compiles` for structural
     steps, and put `tests-pass` and `full` on the tasks where the feature comes together. At least
     one task, normally the last in the graph, is `full`.
5. **Build the graph.**
   - `depends_on` means "needs this task's code to exist", not "is easier after". Fewer edges means
     more parallelism.
   - Check that the graph is acyclic and that no task is orphaned.
   - Number tasks in topological order and compute waves: wave 1 has no dependencies, wave *n* holds
     tasks whose dependencies are all in earlier waves.
   - Identify **chains**: maximal paths where each task has exactly one dependency and that
     dependency has exactly one dependent. Chains are what `heist-job` can stack with `gh stack`.
6. **Review the breakdown with the user.** Show a table (ID, title, depends on, wave, validation level), the
   Mermaid graph and the chains. Ask for changes; iterate until approved.
7. **Publish** to the design's backend, following [backends.md](../../references/backends.md):
   create the task issues or files first, then link dependencies, then update the epic with the
   sections from [EPIC_TEMPLATE.md](assets/EPIC_TEMPLATE.md), using the real issue numbers or links.
8. **Report** the epic and task references, and tell the user to start the run with
   `/heist-job <epic reference>`, preferably in a fresh session.

## Notes

- Paste the atomic-feature contract from artifacts.md verbatim into the epic and every task.
- A task that only makes sense together with another is one task, not two with an edge.
- Do not create task issues until the user approves the breakdown.
