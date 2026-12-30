#!/usr/bin/env node
/**
 * Design-system guard for screens (app/ and components/, excluding app/globals.css
 * and email or generated-image files that cannot read CSS variables). Fails on:
 * literal colours, Tailwind palette colours, gradients, heavy shadows, em/en dashes in copy,
 * emoji, and hand-set control heights on buttons and inputs.
 */
import { readdirSync, readFileSync, statSync } from "node:fs"
import { join, relative } from "node:path"

const root = process.cwd()
const roots = ["app", "components"]
const skip = [/^app\/globals\.css$/, /^app\/styles\//, /opengraph-image\.tsx$/, /icon\.tsx$/, /^app\/admin\/design\//]

const palette =
  "(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(?:50|[1-9]00|950)"

const rules = [
  { name: "literal colour", re: /#[0-9a-fA-F]{3,8}\b(?![\w-])|\b(?:rgb|rgba|hsl|hsla|oklch)\(/ },
  { name: "palette colour", re: new RegExp(`\\b(?:bg|text|border|ring|fill|stroke|from|to|via|outline|decoration)-${palette}\\b`) },
  { name: "black/white utility", re: /\b(?:bg|text|border)-(?:black|white)\b(?!\/)/ },
  { name: "gradient", re: /\bbg-(?:linear|radial|conic|gradient)-|linear-gradient\(|radial-gradient\(/ },
  { name: "heavy shadow", re: /\bshadow-(?:md|lg|xl|2xl)\b/ },
  { name: "em or en dash", re: /[–—]/ },
  { name: "emoji", re: /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u },
  { name: "hand-set control height", re: /<(?:Button|Input|SelectTrigger)\b[^>]*className="[^"]*\bh-\d/ },
  // Motion: name the properties, and time everything on Astryx's tokens (see DESIGN.md, Motion).
  { name: "transition-all", re: /\btransition-all\b|transition:\s*all\b/ },
  { name: "literal duration or easing", re: /\b(?:duration|delay)-\d+\b|\bease-(?:linear|in|out|in-out)\b/ },
  { name: "looping animation", re: /\banimate-(?:pulse|bounce|ping)\b/ },
]

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path, out)
    else if (/\.(tsx?|css)$/.test(name)) out.push(path)
  }
  return out
}

const problems = []
for (const base of roots) {
  for (const file of walk(join(root, base))) {
    const rel = relative(root, file)
    if (skip.some((r) => r.test(rel))) continue
    const lines = readFileSync(file, "utf8").split("\n")
    lines.forEach((line, i) => {
        if (line.includes("design-check-ignore") || lines[i - 1]?.includes("design-check-ignore")) return
        for (const rule of rules) if (rule.re.test(line)) problems.push(`${rel}:${i + 1}  ${rule.name}: ${line.trim().slice(0, 120)}`)
      })
  }
}

if (problems.length) {
  console.error(`Design check failed (${problems.length}):\n${problems.join("\n")}`)
  process.exit(1)
}
console.log("Design check passed.")
