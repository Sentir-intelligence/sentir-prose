# Prose: how behaviour gets built here

Rules for any agent working in this repo. Brand and UI rules are in
`AGENTS.md`; these are about behaviour. Each rule has its reason so you can
tell a rule from a taste.

## Where things live

| What | Where | Who changes it |
|---|---|---|
| Why we're building it | Product Brief in Confluence (linked from `story.md`) | FDE |
| The user story | `specs/<story>/story.md` | FDE |
| Steps, guards, Back, Never | `specs/<story>/journeys.md` | FDE |
| Every input: type, unit, limits, empty | `specs/<story>/fields.md` | FDE |
| Acceptance examples (EX-IDs) | `specs/<story>/acceptance.md` | FDE |
| Generated flow data | `specs/<story>/journeys.json` | `journey-check --emit` only |
| How it gets built | `specs/<story>/plan.md` | Engineer, in a pull request |
| Lasting architectural decisions | `docs/adr/NNNN-name.md` | Engineer writes, ADR owner approves |
| Locked journey tests | `tests/journeys/<story>/` with `.approved` | Engineer writes and reviews |

## Rules

**The specs are the source of behaviour, not the prototype or Figma.** Figma
shows the look and the prototype shows the feel, but guards, Back and Never
are only written down in `journeys.md`. That's the part models get wrong when
they infer it, so don't infer it: read it.

**Never paraphrase the specs.** Quote step IDs and EX-IDs exactly, in plans,
code comments, test names and pull requests. Every retelling loses a
condition, and the conditions are the behaviour.

**Build each journey's flow from `journeys.json`, in one module.** One state
machine per journey, its transitions taken from the generated JSON. Screens
send events; they never navigate on their own. A flow spread across
components is how a spinner never stops or Save stays live mid-request.

**Don't add, skip, merge or reorder steps.** No shortcuts, extra confirmations
or auto-advance the table doesn't say.

**Where the specs are silent, stop and ask.** A missing guard, a button with
no row, an input with no field: raise it with the engineer. Don't fill it with
a sensible default. The engineer asks the FDE, or decides if they can't
answer in time and records it in `plan.md`; either way a person decides, not
the agent.

**Locked tests are the definition of done.** A hook stops you editing
`tests/journeys/<story>/` once it has `.approved`, and CI rejects changes
without a reviewer's label. If a test or spec looks wrong, stop and say so:
quote the row or example, describe what the app does, and say what you'd
change. Never change a test to make it pass, skip it, or special-case the app
to satisfy it.

**Store clean primitives, as `fields.md` says.** Numbers as numbers, yes/no
as booleans, dates as ISO strings, empty as `null` (never `0` or `""`). Units
live in the schema, never in the value. Free text that hides a number and a
unit can't be totalled, sorted or validated downstream.

**Read `docs/adr/` before any architectural change.** Accepted ADRs are
decisions someone made on purpose, with reasons. Never contradict one, or
"improve" what it decided, without raising it. A new architectural choice gets
its own ADR in the same pull request.

**Agents work inside the engineer's branch.** They never push to main,
merge, or add `prose:*` approval labels. Those are people's decisions.

**Small pull requests, with evidence.** One task from `plan.md` per pull
request, roughly an hour of agent work. Each one names the EX-IDs it makes
pass and attaches the journey recordings. "All tests pass" on its own tells a
reviewer very little.

## Commands

```bash
node scripts/prose/journey-check.mjs --emit      # after the FDE changes specs
node scripts/prose/journey-check.mjs --check --coverage
npx playwright test -c playwright.prose.config.ts
```
