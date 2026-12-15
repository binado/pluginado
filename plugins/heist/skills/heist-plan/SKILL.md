---
name: heist-plan
description: Design a feature with the user through an eager question-driven interview, then write and publish a design doc that records every decision so implementers never have to decide anything themselves. First stage of a heist (plan → crew → job → debrief). Use when the user wants to design, spec or plan a feature, or runs /heist-plan.
argument-hint: "Design token refresh for the API client."
disable-model-invocation: true
---

Run the design stage of a heist: interview the user until no decision is left open, then publish a
design doc that is the single source of truth for everything downstream.

Read [artifacts.md](../../references/artifacts.md) and [backends.md](../../references/backends.md)
(at the plugin root) before starting.

## Workflow

1. **Frame the feature.** Use the arguments and the conversation. Restate the feature in two or
   three sentences and propose a slug. Ask if either is off.
2. **Study the codebase first.** Find the modules, types, conventions and tests the feature touches.
   Questions must offer options that fit the existing code, not generic ones.
3. **Interview.** Work through the sections of [DESIGN_TEMPLATE.md](assets/DESIGN_TEMPLATE.md) in
   order. For every open decision:
   - Ask with the host's question tool (`AskUserQuestion` in Claude Code, `request_user_input`
     in Codex; if neither is available, ask in chat and wait): 2–4 concrete options, the
     recommended one first and marked `(Recommended)`, each with its trade-off. Batch up to
     three related questions per call.
   - Be eager: ask rather than assume whenever an implementer could reasonably choose differently.
     Names, signatures, error types, defaults, edge-case behaviour and file placement all count.
   - Do not ask what the code or a sensible convention already settles. State the choice instead
     and let the user object.
   - Keep a running list of open questions and show it whenever it changes. Move each answer into
     the decision log with its alternatives and rationale.
4. **Close the gaps.** Before drafting, re-read the template and check that each section can be
   written without "TBD", "probably" or "e.g." standing in for a decision. Any that cannot go back
   to step 3.
5. **Draft.** Fill [DESIGN_TEMPLATE.md](assets/DESIGN_TEMPLATE.md). Write public API and types as
   real code in the project's language. The **Open questions** section must be empty. Show the
   draft and ask for changes; iterate until the user approves.
6. **Pick the backend.** Ask with `AskUserQuestion` (Claude Code) or `request_user_input`
   (Codex) where to publish: local markdown, GitHub issue, or Linear issue. Follow
   [backends.md](../../references/backends.md) for the chosen one.
7. **Publish** and give the user the path, issue URL or issue ID.
8. **Hand off.** Offer to run `heist-crew` now in this session, or tell the user they can run
   `/heist-crew <reference>` later in a fresh one.

## Notes

- The design doc describes *what* and *why*, and *how* wherever an implementer would otherwise have
  to choose. It does not split the work into tasks; that is `heist-crew`'s job.
- Prefer a decision with a stated rationale over an option left open "for the implementer".
- Redact secrets, tokens and personal data from anything published.
