# pluginado

Repository hosting some of my skills.

## Installation instructions

### claude code

From the tui:

```
/plugin install workflow --marketplace binado/pluginado
```

From the shell:

```
claude plugin marketplace add binado/pluginado
claude plugin add workflow@pluginado
```

### opencode

```sh
opencode plugin add github:binado/pluginado
```

The root `package.json` + `opencode/index.ts` form a single OpenCode plugin
that registers every `plugins/*/skills/*` skill as a native OpenCode skill
at load, with the id `<plugin>:<skill>` (e.g. `workflow:handoff-read`).
Update with `opencode plugin update`.

(please don't mind the cacophony)

## Plugins

| Plugin | Contents |
| --- | --- |
| [workflow](plugins/workflow/README.md) | `handoff-read`, `handoff-write`, `to-issue`, `scratchpad`, `pr-stack-orchestrator` skills |
| [healthy-repo](plugins/healthy-repo/README.md) | `create-readme`, `version-bump` skills |
| [julia](plugins/julia/README.md) | `benchmark` skill |
| [heist](plugins/heist/README.md) | `heist-plan`, `heist-crew`, `heist-job`, `heist-debrief` skills; `heist-operative`, `heist-auditor` agents |
| [research](plugins/research/README.md) | `arxiv`, `latex`, `notebook` skills |

## Skills

| Skill | Description |
| --- | --- |
| [handoff-read](plugins/workflow/skills/handoff-read/SKILL.md) | Read the latest handoff document and resume the work it describes. |
| [handoff-write](plugins/workflow/skills/handoff-write/SKILL.md) | Compact the current conversation into a handoff document for another agent to pick up. |
| [to-issue](plugins/workflow/skills/to-issue/SKILL.md) | Write up the current problem as a GitHub issue labelled bug, feature or perf, and post it with the gh CLI. |
| [scratchpad](plugins/workflow/skills/scratchpad/SKILL.md) | Create a temporary computation script in the repo's `.scratchpad/` directory, run it, explain its output, and ask whether to delete it. |
| [create-readme](plugins/healthy-repo/skills/create-readme/SKILL.md) | Create a concise README.md for a repository or package from a standard template. |
| [version-bump](plugins/healthy-repo/skills/version-bump/SKILL.md) | Bump a package version, update CHANGELOG.md, open a release PR, and tag the release. |
| [benchmark](plugins/julia/skills/benchmark/SKILL.md) | Benchmark Julia code with BenchmarkTools by writing a script to `./.benchmark/<name>.jl`, running it, summarizing each trial's statistics in a table, and saving them to a CSV. |
| [heist-plan](plugins/heist/skills/heist-plan/SKILL.md) | Design a feature through a question-driven interview and publish a design doc that leaves no decision open. |
| [heist-crew](plugins/heist/skills/heist-crew/SKILL.md) | Review a design doc's brittle points with the user, then break it into PR-sized tasks with a dependency graph and waves, and publish them under an epic. |
| [heist-job](plugins/heist/skills/heist-job/SKILL.md) | Orchestrate operatives in worktrees to implement, PR (stacked), CI-watch and squash-merge every task. |
| [heist-debrief](plugins/heist/skills/heist-debrief/SKILL.md) | Audit the merged feature against its design, ledger and quality lenses, then open the final PR. |
| [arxiv](plugins/research/skills/arxiv/SKILL.md) | Fetch an arXiv paper PDF and LaTeX source into .research/references using the bundled fetch script. |
| [latex](plugins/research/skills/latex/SKILL.md) | Write clear academic LaTeX. |
| [notebook](plugins/research/skills/notebook/SKILL.md) | Write well-structured Jupyter, marimo, or Pluto notebooks with a title, imports cell, config cell, and semantic sections. |

## Acknowledgments

- The `handoff-read` and `handoff-write` skills were adapted from Matt Pocock's [`handoff` skill](https://github.com/mattpocock/skills/blob/main/skills/productivity/handoff/SKILL.md)
