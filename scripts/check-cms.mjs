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
if (missing.size) { console.error(`No field in public/cms/config.js for:\n  ${[...missing].join("\n  ")}`); process.exit(1) }
console.log(`every key in ${files} content files has a field`)
