# [<slug> T<NN>] <Task title>

**Epic:** <epic reference> · **Depends on:** <T01, T02 | none> · **Wave:** <n> · **Validation level:** `<none | compiles | tests-pass | full>`

## Goal

<One or two sentences: what exists after this PR that did not before.>

## Design references

- § <Design section> — <what this task takes from it>

## Scope

- `<path>` — <change>

## Out of scope

- <Neighbouring change that a later task, or nobody, makes.>

## Acceptance criteria

- [ ] <Checkable statement about the code after this PR.>

## Atomic feature

> **Atomic feature.** This task is one step of a feature that lands as a whole: every task PR is
> merged within the same run, and only the final state has to be correct. Intermediate states may
> leave code unused, tests failing or behaviour incomplete when a later task changes it. Do not add
> shims, compatibility layers, feature flags or tests for states that a later task replaces. Do only
> the validation this task's **validation level** asks for; full validation happens in the tasks
> marked `full` and in the debrief.
