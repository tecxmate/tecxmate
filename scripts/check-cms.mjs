// Checks that every key in the files edited at /cms has a field in public/cms/config.js. Decap can drop a key
// it does not know when the file is saved.  Run: node scripts/check-cms.mjs
import { readFile } from "node:fs/promises"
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
for (const c of collections) for (const f of c.files) { walk(JSON.parse(await readFile(root + f.file, "utf8")), f.fields, f.file); files++ }
if (missing.size) { console.error(`No field in public/cms/config.js for:\n  ${[...missing].join("\n  ")}`); process.exit(1) }
console.log(`every key in ${files} content files has a field`)
