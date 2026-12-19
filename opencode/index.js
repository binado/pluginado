import { Plugin, Skill } from "@opencode/plugin"
import { readdir, readFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

// The package root (the directory holding plugins/): this entry lives in
// opencode/, so the root is one level up. Works both in a checkout and in
// an installed copy, since `files` in package.json ships plugins/ too.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")

function parseSkill(text) {
  const match = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!match) return { meta: {}, body: text }
  const meta = {}
  for (const line of match[1].split("\n")) {
    const kv = line.match(/^([a-z-]+):\s*(.*)$/)
    if (kv) meta[kv[1]] = kv[2].trim()
  }
  return { meta, body: match[2].replace(/^\n/, "") }
}

// Every plugins/<plugin>/skills/<skill>/SKILL.md is one skill. The id is
// the directory name, matching filesystem skill discovery.
async function discover() {
  const skills = []
  const pluginsDir = path.join(root, "plugins")
  for (const plugin of await readdir(pluginsDir, { withFileTypes: true })) {
    if (!plugin.isDirectory()) continue
    const skillsDir = path.join(pluginsDir, plugin.name, "skills")
    let entries
    try {
      entries = await readdir(skillsDir, { withFileTypes: true })
    } catch {
      continue
    }
    for (const entry of entries) {
      if (!entry.isDirectory()) continue
      const file = path.join(skillsDir, entry.name, "SKILL.md")
      let text
      try {
        text = await readFile(file, "utf8")
      } catch {
        continue
      }
      const { meta, body } = parseSkill(text)
      skills.push({
        id: entry.name,
        name: meta.name ?? entry.name,
        description: meta.description ?? "",
        noAutoInvoke: meta["disable-model-invocation"] === "true",
        path: file,
        content: body,
      })
    }
  }
  return skills
}

export default Plugin.define({
  id: "pluginado",
  async setup(ctx) {
    const skills = await discover()
    await ctx.skill.transform((editor) => {
      for (const skill of skills) {
        // Filesystem discovery (e.g. ~/.agents/skills) may already have
        // registered this id; registering twice is an error, so skip.
        if (editor.get(skill.id)) continue
        editor.add({
          id: Skill.ID.make(skill.id),
          name: Skill.Name.make(skill.name),
          description: skill.description,
          path: Skill.Info.fields.path.make(skill.path),
          content: skill.content,
        })
        if (skill.noAutoInvoke) {
          editor.update(skill.id, (registered) => {
            registered.autoinvoke = false
          })
        }
      }
    })
  },
})
