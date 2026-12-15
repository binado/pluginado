# Heist debrief: <Feature title>

> slug: `<slug>` · epic: <reference> · diff: `<base>...<head>` · <YYYY-MM-DD>

## Verdict

<**Clean** | **Clean after fixes** | **Follow-up needed** | **Rejected**>. <One or two sentences.>

## CI

| Check | Result |
| --- | --- |
| <format / lint / build / tests / remote CI> | pass / fail |

## Design conformance

| Design section | Verdict | Evidence |
| --- | --- | --- |
| § Public API | implemented / deviated / missing | `<path:line>` — <note> |

Amendments honoured: <D7 (amendment, T04) ✓ …>

## Acceptance criteria

| Task | Criterion | Met? |
| --- | --- | --- |
| T01 | | yes / no / partial |

## Red-merge ledger

| Task | Check | Now | Note |
| --- | --- | --- | --- |
| T02 | `test (ubuntu)` | green / red | |

## Intermediate-state leftovers

- <dead shim, orphaned TODO, unused export, skipped test, compatibility code nobody calls>

## Quality findings

| Severity | Finding | Location | Resolution |
| --- | --- | --- | --- |
| blocker / major / minor | | `<path:line>` | fixed in #n / follow-up T0x / accepted: <reason> |

## Follow-ups

- <T0x added to the epic, or none>
