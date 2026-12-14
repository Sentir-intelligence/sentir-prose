#!/usr/bin/env node
// Prose journey check.
//
// Reads every story folder under specs/ (ST-*), checks journeys.md, fields.md
// and acceptance.md against the Prose formats, and fails on anything an agent
// would otherwise have to guess: a blank guard, a Next that goes nowhere, a
// number field without a unit, an example pointing at a step that doesn't
// exist.
//
//   node scripts/prose/journey-check.mjs             check the specs
//   node scripts/prose/journey-check.mjs --emit      also write journeys.json per story
//   node scripts/prose/journey-check.mjs --check     fail if any journeys.json is out of date (CI)
//   node scripts/prose/journey-check.mjs --coverage  fail if a handed-over story has an
//                                                    example with no test, or a test cites
//                                                    an example that doesn't exist
//
// Options: --specs <dir> (default specs), --tests <dir> (default tests/journeys)
//
// journeys.json is generated. Edit the markdown, run --emit, commit both.

import fs from "node:fs"
import path from "node:path"

const args = process.argv.slice(2)
const flag = (f) => args.includes(f)
const opt = (f, d) => {
  const i = args.indexOf(f)
  return i >= 0 && args[i + 1] ? args[i + 1] : d
}
const SPECS = opt("--specs", "specs")
const TESTS = opt("--tests", "tests/journeys")
const EMIT = flag("--emit")
const CHECK = flag("--check")
const COVERAGE = flag("--coverage")

const errors = []
const warnings = []
const err = (where, msg) => errors.push(`${where}: ${msg}`)
const warn = (where, msg) => warnings.push(`${where}: ${msg}`)

// Values that mean "nobody decided". Guards and Never cells must be decided.
const UNDECIDED = /^(|\?+|tbd|todo|open|-|—|–|n\/a)$/i

// ---------- markdown table parsing ----------

function splitRow(line) {
  let s = line.trim()
  if (s.startsWith("|")) s = s.slice(1)
  if (s.endsWith("|")) s = s.slice(0, -1)
  return s.split(/(?<!\\)\|/).map((c) => c.replace(/\\\|/g, "|").trim())
}

// Returns sections: [{ heading, lines: [non-table text], tables: [[{col: val}]] }]
function parseMarkdown(text) {
  const sections = [{ heading: null, lines: [], tables: [] }]
  const lines = text.split(/\r?\n/)
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const h2 = line.match(/^##\s+(.*)$/)
    if (h2) {
      sections.push({ heading: h2[1].trim(), lines: [], tables: [] })
      continue
    }
    const cur = sections[sections.length - 1]
    if (line.trim().startsWith("|") && lines[i + 1] && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1])) {
      const header = splitRow(line)
      i += 2
      const rows = []
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const cells = splitRow(lines[i])
        const row = {}
        header.forEach((h, k) => (row[h] = cells[k] ?? ""))
        row.__line = i + 1
        rows.push(row)
        i++
      }
      i--
      cur.tables.push(rows)
      continue
    }
    if (!line.trim().startsWith(">")) cur.lines.push(line)
  }
  return sections
}

const read = (p) => (fs.existsSync(p) ? fs.readFileSync(p, "utf8") : null)

// ---------- journeys.md ----------

const COLS = ["Step", "Frame", "Trigger", "Only if", "What happens", "Next", "Back / Cancel", "Never"]

function checkJourneys(story, file) {
  const text = read(file)
  const where = path.relative(process.cwd(), file)
  if (text === null) return err(where, "missing")
  const journeys = {}
  for (const s of parseMarkdown(text)) {
    if (!s.heading) continue
    const m = s.heading.match(/^(H|U\d+)\s+(.+)$/)
    if (!m) {
      warn(where, `section "${s.heading}" isn't a journey (expected "H Happy path" or "U1 [when]"), skipped`)
      continue
    }
    const [, id, name] = m
    if (journeys[id]) err(where, `journey ${id} appears twice`)
    const branch = s.lines.map((l) => l.match(/^\s*Branches from:\s*(\S+)/i)).find(Boolean)
    const j = { id, name, branchesFrom: branch ? branch[1] : null, steps: {} }
    if (id !== "H" && !j.branchesFrom) err(where, `journey ${id} needs a "Branches from: <step>" line`)
    if (s.tables.length === 0) err(where, `journey ${id} has no step table`)
    for (const table of s.tables) {
      if (table.length && !COLS.every((c) => c in table[0])) {
        err(where, `journey ${id} table needs the columns: ${COLS.join(" | ")}`)
        continue
      }
      for (const r of table) {
        const at = `${where}:${r.__line}`
        const stepId = r["Step"]
        if (!new RegExp(`^${id}\\.\\d+$`).test(stepId)) {
          err(at, `step "${stepId}" should look like ${id}.1, ${id}.2 ...`)
          continue
        }
        let step = j.steps[stepId]
        const first = !step
        if (first) step = j.steps[stepId] = { frame: r["Frame"], back: r["Back / Cancel"], on: [] }
        if (!r["Frame"]) err(at, `${stepId} has no Frame`)
        else if (!first && r["Frame"] !== step.frame) err(at, `${stepId} has two different Frames`)
        if (!r["Trigger"]) err(at, `${stepId} has no Trigger`)
        if (UNDECIDED.test(r["Only if"])) err(at, `${stepId} "${r["Trigger"]}": Only if isn't decided. The FDE fills this in; write "always" if there's no condition`)
        if (UNDECIDED.test(r["Never"])) err(at, `${stepId} "${r["Trigger"]}": Never isn't decided. Write "nothing extra" if there's nothing to add`)
        if (!r["What happens"]) err(at, `${stepId} "${r["Trigger"]}": What happens is blank`)
        const back = r["Back / Cancel"]
        if (UNDECIDED.test(back)) err(at, `${stepId}: Back / Cancel isn't decided`)
        else if (first && /^as above$/i.test(back)) err(at, `${stepId}: "as above" only works on a step's second and later rows`)
        if (!r["Next"]) err(at, `${stepId} "${r["Trigger"]}": Next is blank (use a step ID, "end" or "exit: <where>")`)
        if (step.on.some((t) => t.trigger === r["Trigger"])) err(at, `${stepId} has two rows for the trigger "${r["Trigger"]}"`)
        step.on.push({
          trigger: r["Trigger"],
          onlyIf: r["Only if"],
          does: r["What happens"],
          next: r["Next"],
          never: r["Never"],
          ...(first ? {} : { back: /^as above$/i.test(back) ? undefined : back }),
        })
      }
    }
    journeys[id] = j
  }
  if (!journeys.H) err(where, `no happy path. Add a "## H Happy path" section`)

  // Cross-references
  const allSteps = new Set(Object.values(journeys).flatMap((j) => Object.keys(j.steps)))
  const targets = new Set()
  for (const j of Object.values(journeys)) {
    if (j.branchesFrom && !allSteps.has(j.branchesFrom)) err(where, `journey ${j.id} branches from ${j.branchesFrom}, which doesn't exist`)
    for (const [sid, s] of Object.entries(j.steps)) {
      for (const t of s.on) {
        const n = t.next
        if (/^end$/i.test(n) || /^exit:/i.test(n)) continue
        if (!allSteps.has(n)) err(where, `${sid} "${t.trigger}" goes to ${n}, which doesn't exist (use a step ID, "end" or "exit: <where>")`)
        targets.add(n)
      }
    }
  }
  for (const j of Object.values(journeys)) {
    const ids = Object.keys(j.steps)
    ids.forEach((sid, k) => {
      if (k === 0) return // first step of a journey is entered from outside the table
      if (!targets.has(sid)) warn(where, `${sid} is never reached: no row has it as Next`)
    })
  }
  return { journeys, allSteps }
}

// ---------- fields.md ----------

const TYPES = /^(number|money|date|datetime|yes\/no|text|file|choice:\s*\S.*)$/i

function checkFields(file) {
  const text = read(file)
  const where = path.relative(process.cwd(), file)
  if (text === null) {
    err(where, "missing")
    return []
  }
  const rows = parseMarkdown(text).flatMap((s) => s.tables.flat())
  const fields = []
  const seen = new Set()
  for (const r of rows) {
    const at = `${where}:${r.__line}`
    const name = r["Field"]
    if (!name && !r["Type"]) continue // empty template row
    if (!name) {
      err(at, "a row has no Field name")
      continue
    }
    if (seen.has(name)) err(at, `${name} appears twice`)
    seen.add(name)
    const type = (r["Type"] || "").trim()
    if (!TYPES.test(type)) err(at, `${name}: Type "${type}" should be number, money, date, datetime, yes/no, text, file or "choice: a, b, c"`)
    const isNum = /^(number|money)$/i.test(type)
    if (isNum && !r["Unit"]) err(at, `${name}: a ${type} field needs a Unit (shown beside the field, never typed into it)`)
    if (isNum && !/^\d+$/.test(r["Decimals"] || "")) err(at, `${name}: a ${type} field needs Decimals as a whole number`)
    const min = r["Min"], max = r["Max"]
    if (isNum || /^file$/i.test(type)) {
      if (min && isNaN(Number(min))) err(at, `${name}: Min "${min}" isn't a number`)
      if (max && isNaN(Number(max))) err(at, `${name}: Max "${max}" isn't a number`)
      if (min && max && Number(min) > Number(max)) err(at, `${name}: Min is more than Max`)
    }
    if (!/^(yes|no)$/i.test(r["Required"] || "")) err(at, `${name}: Required should be yes or no`)
    if (UNDECIDED.test(r["Empty means"] || "")) err(at, `${name}: Empty means isn't decided. Write "not allowed" if it can't be empty`)
    if (/^text$/i.test(type) && /\b(qty|quantity|amount|price|cost|area|length|width|height|weight|count|total|rate|date)\b/i.test(name))
      warn(at, `${name} is text but its name suggests a number, money or date. Check it isn't hiding a number and unit in one box`)
    const choice = type.match(/^choice:\s*(.*)$/i)
    fields.push({
      field: name,
      type: choice ? "choice" : type.toLowerCase(),
      ...(choice ? { options: choice[1].split(",").map((o) => o.trim()).filter(Boolean) } : {}),
      unit: r["Unit"] || null,
      min: min === "" || min === undefined ? null : isNaN(Number(min)) ? min : Number(min),
      max: max === "" || max === undefined ? null : isNaN(Number(max)) ? max : Number(max),
      decimals: /^\d+$/.test(r["Decimals"] || "") ? Number(r["Decimals"]) : null,
      required: /^yes$/i.test(r["Required"] || ""),
      emptyMeans: r["Empty means"],
    })
  }
  return fields
}

// ---------- acceptance.md ----------

const allExampleIds = new Map() // EX id -> story

function expandRefs(ref, allSteps, journeyIds) {
  const out = []
  for (const part of ref.split(",").map((p) => p.trim()).filter(Boolean)) {
    const range = part.match(/^(\S+)\s+to\s+(\S+)$/i)
    if (range) out.push(range[1], range[2])
    else out.push(part)
  }
  return out.map((r) => ({ ref: r, ok: allSteps.has(r) || journeyIds.has(r) }))
}

function checkAcceptance(story, file, journeys, allSteps) {
  const text = read(file)
  const where = path.relative(process.cwd(), file)
  if (text === null) {
    err(where, "missing")
    return []
  }
  const journeyIds = new Set(Object.keys(journeys))
  const covered = new Set()
  const examples = []
  for (const r of parseMarkdown(text).flatMap((s) => s.tables.flat())) {
    const at = `${where}:${r.__line}`
    const id = r["ID"]
    if (!/^EX-\d{3}$/.test(id || "")) {
      err(at, `ID "${id}" should look like EX-001`)
      continue
    }
    if (allExampleIds.has(id)) err(at, `${id} is already used in ${allExampleIds.get(id)}. IDs are unique across the repo`)
    allExampleIds.set(id, story)
    const refs = expandRefs(r["Step"] || "", allSteps, journeyIds)
    if (!refs.length) err(at, `${id} has no Step`)
    for (const { ref, ok } of refs) {
      if (!ok) err(at, `${id} points at ${ref}, which isn't a journey or step in journeys.md`)
      else covered.add(ref.split(".")[0])
    }
    const g = (r["Guardrail"] || "").trim()
    if (g && !g.split(",").every((x) => /^G\d+$/.test(x.trim()))) err(at, `${id}: Guardrail should be blank or IDs like G1, G2`)
    for (const c of ["Given", "When", "Then"]) if (!r[c]) err(at, `${id}: ${c} is blank`)
    examples.push({ id, step: r["Step"], guardrails: g ? g.split(",").map((x) => x.trim()) : [], given: r["Given"], when: r["When"], then: r["Then"] })
  }
  for (const jid of journeyIds) if (!covered.has(jid)) err(where, `journey ${jid} has no acceptance example`)
  return examples
}

// ---------- tests coverage ----------

function testFiles(dir) {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name)
    if (d.isDirectory()) return d.name.startsWith("_") ? [] : testFiles(p) // _example, _template
    return /\.(spec|test)\.[cm]?[jt]sx?$/.test(d.name) ? [p] : []
  })
}

function testedExamples() {
  const found = new Map() // EX id -> files
  for (const f of testFiles(TESTS)) {
    const src = fs.readFileSync(f, "utf8")
    for (const m of src.matchAll(/\btest(?:\.\w+)?\(\s*["'`](EX-\d{3})\b/g)) {
      if (!found.has(m[1])) found.set(m[1], [])
      found.get(m[1]).push(path.relative(process.cwd(), f))
    }
  }
  return found
}

// ---------- run ----------

if (!fs.existsSync(SPECS)) {
  console.error(`No ${SPECS}/ folder. Run this from the repo root, or pass --specs <dir>.`)
  process.exit(1)
}

const stories = fs
  .readdirSync(SPECS, { withFileTypes: true })
  .filter((d) => d.isDirectory() && /^ST-\d+(\.\d+)*/.test(d.name))
  .map((d) => d.name)
  .sort()

const handedOver = []
for (const story of stories) {
  const dir = path.join(SPECS, story)
  const id = story.match(/^(ST-\d+(?:\.\d+)*)/)[1]
  const j = checkJourneys(story, path.join(dir, "journeys.md")) || { journeys: {}, allSteps: new Set() }
  const fields = checkFields(path.join(dir, "fields.md"))
  const acceptance = checkAcceptance(story, path.join(dir, "acceptance.md"), j.journeys, j.allSteps)
  if (fs.existsSync(path.join(dir, "plan.md"))) handedOver.push({ story, acceptance })

  const out = {
    $comment: "Generated by scripts/prose/journey-check.mjs --emit from journeys.md, fields.md and acceptance.md. Don't edit by hand.",
    story: id,
    journeys: j.journeys,
    fields,
    acceptance,
  }
  const json = JSON.stringify(out, null, 2) + "\n"
  const jsonPath = path.join(dir, "journeys.json")
  if (EMIT) fs.writeFileSync(jsonPath, json)
  else if (CHECK) {
    const existing = read(jsonPath)
    if (existing === null) err(path.relative(process.cwd(), jsonPath), "missing. Run journey-check --emit and commit it")
    else if (existing !== json) err(path.relative(process.cwd(), jsonPath), "out of date with the markdown. Run journey-check --emit and commit it")
  }
}

if (COVERAGE) {
  const tested = testedExamples()
  for (const { story, acceptance } of handedOver) {
    for (const ex of acceptance)
      if (!tested.has(ex.id)) err(`${SPECS}/${story}`, `${ex.id} has no journey test. Name a test starting "${ex.id} ..." in ${TESTS}/`)
  }
  for (const [id, files] of tested) if (!allExampleIds.has(id)) err(files[0], `test cites ${id}, which isn't in any acceptance.md`)
}

for (const w of warnings) console.warn(`warning  ${w}`)
for (const e of errors) console.error(`error    ${e}`)
const summary = `${stories.length} stor${stories.length === 1 ? "y" : "ies"}, ${allExampleIds.size} examples, ${errors.length} error${errors.length === 1 ? "" : "s"}, ${warnings.length} warning${warnings.length === 1 ? "" : "s"}`
if (errors.length) {
  console.error(`\nProse journey check failed: ${summary}`)
  process.exit(1)
}
console.log(`Prose journey check passed: ${summary}${EMIT ? ". journeys.json written" : ""}`)
