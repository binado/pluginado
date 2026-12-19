import { Plugin, Skill } from "@opencode/plugin"
import type { Dirent } from "node:fs"
import { readdir, readFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

// The package root (the directory holding plugins/): this entry lives in
// opencode/, so the root is one level up. Works both in a checkout and in
// an installed copy, since `files` in package.json ships plugins/ too.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")

interface SkillFile {
  id: string
  name: string
  description: string
  disableModelInvocation: boolean
  path: string
  content: string
}

function parseSkill(text: string): { meta: Record<string, string>; body: string } {
  const match = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!match) return { meta: {}, body: text }
  const meta: Record<string, string> = {}
  for (const line of match[1].split("\n")) {
    const kv = line.match(/^([a-z-]+):\s*(.*)$/)
    if (kv) meta[kv[1]] = kv[2].trim()
  }
  return { meta, body: match[2].replace(/^\n/, "") }
}

// Only a missing path means "nothing here". Anything else (EACCES, EIO, ...)
// is rethrown so a broken install fails loudly instead of dropping skills.
function isMissing(err: unknown): boolean {
  return err instanceof Error && "code" in err && err.code === "ENOENT"
}

// Every plugins/<plugin>/skills/<skill>/SKILL.md is one skill. The id is
// namespaced as `<plugin>:<skill>`, the same form Claude Code gives plugin
// skills, so two plugins can each ship a skill with the same directory name.
// The `name` stays the frontmatter name, which the skill bodies refer to.
async function discover(): Promise<SkillFile[]> {
  const skills: SkillFile[] = []
  const pluginsDir = path.join(root, "plugins")
  for (const plugin of await readdir(pluginsDir, { withFileTypes: true })) {
    if (!plugin.isDirectory()) continue
    const skillsDir = path.join(pluginsDir, plugin.name, "skills")
    let entries: Dirent[]
    try {
      entries = await readdir(skillsDir, { withFileTypes: true })
    } catch (err) {
      if (isMissing(err)) continue
      throw err
    }
    for (const entry of entries) {
      if (!entry.isDirectory()) continue
      const file = path.join(skillsDir, entry.name, "SKILL.md")
      let text: string
      try {
        text = await readFile(file, "utf8")
      } catch (err) {
        if (isMissing(err)) continue
        throw err
      }
      const { meta, body } = parseSkill(text)
      skills.push({
        id: `${plugin.name}:${entry.name}`,
        name: meta.name ?? entry.name,
        description: meta.description ?? "",
        disableModelInvocation: meta["disable-model-invocation"] === "true",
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
        // Ids are `<plugin>:<skill>`, so this only fires if something else
        // already registered the same id. Keep that one rather than add a
        // second skill under it.
        if (editor.get(skill.id)) continue
        editor.add({
          id: Skill.ID.make(skill.id),
          name: Skill.Name.make(skill.name),
          description: skill.description,
          path: Skill.Info.fields.path.make(skill.path),
          content: skill.content,
        })
        if (skill.disableModelInvocation) {
          editor.update(skill.id, (registered) => {
            registered.autoinvoke = false
          })
        }
      }
    })
  },
})
