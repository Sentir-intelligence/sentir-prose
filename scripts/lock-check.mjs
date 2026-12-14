#!/usr/bin/env node
// Prose lock check, for CI on pull requests.
//
// Once an engineer has written and reviewed a story's journey tests, they add
// an empty `.approved` file to that story's test folder
// (tests/journeys/ST-x.x-.../). From then on the tests in that folder are
// locked: this check fails any pull request that changes them, or removes the
// `.approved` file, unless the pull request carries the `prose:tests-approved`
// label, which a reviewing engineer adds. Agents never add labels.
//
// It also fails changes to the behaviour files (story.md, journeys.md,
// fields.md, acceptance.md) unless the pull request carries the
// `prose:specs-approved` label, so behaviour changes are always a deliberate,
// reviewed decision. CODEOWNERS can notify the FDE without blocking.
//
// Why: agents asked to make tests pass will, a good share of the time, edit the
// tests instead. A rule in a prompt is a guideline. This is a check.
//
//   BASE_SHA=<base commit> PROSE_TESTS_APPROVED=true|false PROSE_SPECS_APPROVED=true|false \
//     node scripts/prose/lock-check.mjs
//
// Options: --tests <dir> (default tests/journeys), --specs <dir> (default specs)

import { execFileSync } from "node:child_process"
import path from "node:path"

const args = process.argv.slice(2)
const opt = (f, d) => {
  const i = args.indexOf(f)
  return i >= 0 && args[i + 1] ? args[i + 1] : d
}
const TESTS = opt("--tests", "tests/journeys").replace(/\/$/, "")
const SPECS = opt("--specs", "specs").replace(/\/$/, "")
const base = process.env.BASE_SHA
const testsApproved = process.env.PROSE_TESTS_APPROVED === "true"
const specsApproved = process.env.PROSE_SPECS_APPROVED === "true"

if (!base) {
  console.error("BASE_SHA isn't set. In GitHub Actions use ${{ github.event.pull_request.base.sha }}.")
  process.exit(1)
}

const git = (...a) => execFileSync("git", a, { encoding: "utf8" })
const existsAtBase = (p) => {
  try {
    git("cat-file", "-e", `${base}:${p}`)
    return true
  } catch {
    return false
  }
}

const changed = git("diff", "--name-only", `${base}...HEAD`).split("\n").filter(Boolean)
const problems = []

for (const f of changed) {
  if (f.startsWith(`${TESTS}/`)) {
    const parts = f.slice(TESTS.length + 1).split("/")
    if (parts.length < 2) continue // a file directly in tests/journeys, e.g. shared helpers
    const storyDir = `${TESTS}/${parts[0]}`
    if (existsAtBase(`${storyDir}/.approved`) && !testsApproved)
      problems.push(`${f} is a locked journey test (${storyDir}/.approved). Changing it needs the prose:tests-approved label from a reviewer.`)
  }
  if (f.startsWith(`${SPECS}/`) && /\/(story|journeys|fields|acceptance)\.md$/.test(f) && !specsApproved)
    problems.push(`${f} is a behaviour file. Changing it needs the prose:specs-approved label from a reviewer.`)
}

if (problems.length) {
  for (const p of problems) console.error(`error    ${p}`)
  console.error(`\nProse lock check failed: ${problems.length} protected file${problems.length === 1 ? "" : "s"} changed without approval.`)
  console.error("If a test or spec is wrong, change it in its own reviewed pull request, never to fit the code.")
  process.exit(1)
}
console.log(`Prose lock check passed: ${changed.length} changed file${changed.length === 1 ? "" : "s"}, no locked tests or behaviour files changed without approval.`)
