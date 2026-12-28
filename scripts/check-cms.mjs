// Checks that every key in the files edited at /cms has a field in public/cms/config.js. Decap can drop a key
// it does not know when the file is saved.  Run: node scripts/check-cms.mjs
import { readdir, readFile } from "node:fs/promises"
import vm from "node:vm"

const root = new URL("..", import.meta.url).pathname
const context = { module: { exports: {} } }
vm.runInNewContext(await readFile(`${root}public/cms/config.js`, "utf8"), context)
const { collections } = context.module.exports
const missing = new Set()

function walk(value, fields, path) {
  for (const [key, v] of Object.entries(value)) {
    const f = fields.find((x) => x.name === key)
    if (!f) { missing.add(`${path}.${key}`); continue }
    if (f.types) {
      for (const item of v) {
        const t = f.types.find((x) => x.name === item.type)
        if (!t) { missing.add(`${path}.${key}[type=${item.type}]`); continue }
        const { type, ...rest } = item
        walk(rest, t.fields, `${path}.${key}[${type}]`)
      }
    } else if (f.fields) for (const item of Array.isArray(v) ? v : [v]) walk(item, f.fields, `${path}.${key}`)
  }
}

let files = 0
for (const c of collections) {
  // a collection is a list of files, or a folder where every file has the same fields
  const entries = c.folder
    ? (await readdir(root + c.folder)).filter((n) => n.endsWith(".json")).map((n) => ({ file: `${c.folder}/${n}`, fields: c.fields }))
    : c.files
  for (const f of entries) {
    const data = JSON.parse(await readFile(root + f.file, "utf8"))
    walk(data, f.fields, f.file)
    if (c.folder && f.file !== `${c.folder}/${data.slug}.json`) missing.add(`${f.file}: its slug is "${data.slug}"; the file must have the same name`)
    files++
  }
}
// Learn: the menu and the links between lessons must lead somewhere. A menu entry without a file is only announced: the
// site leaves it out until the file arrives.
const read = async (path) => JSON.parse(await readFile(`${root}${path}`, "utf8"))
const lessons = await Promise.all((await readdir(`${root}content/learn/lessons`)).map((n) => read(`content/learn/lessons/${n}`)))
const menu = (await read("content/learn/curriculum.json")).tracks.flatMap((t) => t.lessons)
const written = new Set(lessons.map((l) => l.slug))
const waiting = menu.filter((slug) => !written.has(slug))
const problems = []
const samples = new Set(await readdir(`${root}public/learn/samples`))
for (const l of lessons) {
  if (!menu.includes(l.slug)) problems.push(`${l.slug}: not in content/learn/curriculum.json, so nobody can open it`)
  const text = JSON.stringify(l)
  for (const slug of new Set([...text.matchAll(/\]\(\/learn\/(?!samples\/)([a-z0-9-]+)/g)].map((m) => m[1]).concat(l.basics ?? [])))
    if (!menu.includes(slug)) problems.push(`${l.slug}: links to /learn/${slug}, which does not exist`)
  for (const file of new Set(text.match(/\/learn\/samples\/[\w.%-]+/g) ?? []))
    if (!samples.has(file.split("/").pop())) problems.push(`${l.slug}: offers ${file}, which is not in public/learn/samples`)
}
if (waiting.length) console.log(`in the Learn menu, not written yet: ${waiting.join(", ")}`)
if (problems.length) { console.error(`Learn:\n  ${problems.join("\n  ")}`); process.exitCode = 1 }

// News: an English post has no Chinese characters (Niko, 2026-12-28). Everything outside the "zh" object is English,
// and every sample file a post offers must exist.
const han = /[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]+/g
const english = (value, path, out) => {
  if (typeof value === "string") { for (const m of value.match(han) ?? []) out.push(`${path}: ${m}`) }
  else if (value && typeof value === "object")
    for (const [k, v] of Object.entries(value)) if (k !== "zh") english(v, `${path}.${k}`, out)
}
const news = []
for (const n of (await readdir(`${root}content/news`)).filter((n) => n.endsWith(".json"))) {
  const post = await read(`content/news/${n}`)
  english(post, n.replace(/\.json$/, ""), news)
  for (const file of new Set(JSON.stringify(post).match(/\/learn\/samples\/[\w.%-]+/g) ?? []))
    if (!samples.has(file.split("/").pop())) news.push(`${n}: offers ${file}, which is not in public/learn/samples`)
}
if (news.length) { console.error(`News, Chinese in an English field or a missing sample:\n  ${news.slice(0, 40).join("\n  ")}`); process.exitCode = 1 }

if (missing.size) { console.error(`No field in public/cms/config.js for:\n  ${[...missing].join("\n  ")}`); process.exit(1) }
console.log(`every key in ${files} content files has a field`)
