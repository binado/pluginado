# AGENTS.md

This file provides guidance to AI Agents when working with code in this repository.

## Commands

- `just validate` runs `claude plugin validate --strict` on the marketplace root and each `plugins/*/`. It is the only check in the repo (no tests, no linter). Run it after editing `.claude-plugin/*.json`, `.claude-plugin/marketplace.json`, `plugins/*/plugin.json`, or any SKILL.md frontmatter.
- `just add <plugin> <skill>` to create a new skill from the repo root
- `just edit <plugin> <skill>` to open a skill file with `$EDITOR`
- `just create-plugin <name> <description>` to scaffold a new plugin under `plugins/` (both manifests, README, marketplace entry)

## Architecture

The repo is a personal plugin marketplace for Claude Code, Codex, and Antigravity. `.claude-plugin/marketplace.json` (Claude format) and `.agents/plugins/marketplace.json` (Codex format) list the plugins in `plugins/`.

- **Plugins.** Each `plugins/<name>` is its own plugin with its own `.claude-plugin/plugin.json` manifest (Claude Code) and `plugin.json` manifest (portable agent-plugins.org schema; Codex presentation metadata lives under `extensions.com.openai` there, with no `.codex-plugin/` overlay).
- **Skills.** Each `plugins/<name>/skills/<skill>/SKILL.md` is one skill. The frontmatter `description` is the trigger text. Helper `scripts/` and `assets/` sit beside SKILL.md and are referenced by relative path from the skill body.

## Conventions

- When you add or remove a plugin, update both marketplace files (`.claude-plugin/marketplace.json` and `.agents/plugins/marketplace.json`) and the plugins table in `README.md`.
- When you add or remove a skill, update the skills tables in `README.md` and in that plugin's `README.md`.
