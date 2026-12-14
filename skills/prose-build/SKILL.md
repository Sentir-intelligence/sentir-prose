---
name: prose-build
description: Use in Claude Code when a full-stack engineer takes over a handed-over user story (specs/ST-x.x folder) to plan, test and build it into the app without inventing behaviour.
---

# Prose: build a handed-over story

The forward deployed engineer (FDE) has decided the behaviour: `story.md`,
`journeys.md`, `fields.md` and `acceptance.md` in `specs/<story>/`, plus a
Figma section and a prototype. The engineer you're working with owns how it
gets built, tested and shipped. Your job is to build exactly that behaviour
into the real app.

Read `PROSE.md` and `AGENTS.md` at the repo root first. These rules matter
most:

- **Never paraphrase the specs.** Quote step IDs and EX-IDs exactly.
- **Never infer behaviour the specs don't state.** Stop and ask.
- **Never change a locked test** to get a pass. Escalate instead.

## 1. Check the handover

```bash
node scripts/prose/journey-check.mjs
```

It must pass. Then read every file in the story folder and list, for the
engineer:

- Anything you'd need to guess: a guard that's vague ("valid data"), a step
  whose Back doesn't say what's kept, a Figma button or input with no row
- Anything the real app needs that a prototype didn't: auth, permissions,
  persistence, concurrency, errors from real services
- Conflicts between Figma, the prototype and the specs. The specs win on
  behaviour; report the conflict either way

Questions about behaviour go to the engineer, who asks the FDE or decides. Don't decide them yourself.

## 2. Write the Build plan

Copy `specs/_template/plan.md` to `specs/<story>/plan.md` and fill it in, in a
pull request:

- **Test list:** one journey test per EX-ID, named `EX-00n ...`, plus `T-`
  tests for technical cases the FDE can't see (timeouts, permissions, partial
  failure, concurrency).
- **Tasks:** one per pull request, roughly an hour of agent work each. Task 1
  is always the journey tests, failing. Each task names the EX-IDs it makes
  pass.
- **Agent scope:** paths in scope, paths not to touch, components and
  services to reuse.
- **Architecture:** read `docs/adr/` first. If the plan needs a lasting
  architectural decision, draft an ADR from `docs/adr/0000-template.md` in
  the same pull request. The ADR owner approves it as code owner before the work
  that depends on it.

The engineer reviews it and shares the test list with the FDE so they can see it. The FDE never blocks it.

## 3. Write the journey tests (task 1)

In `tests/journeys/<story>/`, following
`tests/journeys/_example/` and `playwright.prose.config.ts`:

- One `test("EX-00n ...")` per acceptance example. Assert what its Then says,
  nothing more.
- Find things by role and visible label, the way the user does
  (`getByRole("button", { name: "Confirm rooms" })`), never by class names or
  internal IDs.
- For every number, money or date field in `fields.md`, check at least once
  that the saved value is a clean primitive (a number, not "42.5 m²"; `null`,
  not 0).
- Run them. They should fail for the right reason (the feature isn't there
  yet), not because the test is broken.

Open the pull request with the tests, before any implementation. Reviewing
the plan and the tests is the engineer's responsibility, and they do it
before implementation starts. Once they've reviewed them, they add an empty `.approved` file to the folder.
From then on a hook blocks you from editing those tests, and CI rejects
changes without a reviewer's label. That's deliberate: the tests were checked
by a person before the build, and the agent building the feature can't
change what done means.

```bash
node scripts/prose/journey-check.mjs --coverage   # every EX-ID has a test
```

## 4. Build

- **Flow first.** One state machine per journey in a single module, its
  states and transitions generated from `specs/<story>/journeys.json`. Keep
  the `onlyIf`, `does` and `never` text as comments next to each transition so
  a reviewer can check them against `journeys.md`. Screens send events; they
  never navigate on their own. Add a test for each Never.
- **Fields from `fields.md`.** Inputs with the right type, limits and
  decimals, the unit shown beside the field, choices from the listed options,
  empty stored as `null`. One schema per form (e.g. zod), written from
  `fields.md`, validating on both client and server.
- **Look from the client's UI registry.** Install components rather than
  writing them, and follow `AGENTS.md`.
- **Data layer for real.** The prototype's mock data was throwaway. Build
  real APIs, auth and error handling, and keep the shapes from `fields.md`.
- One task per pull request. Don't change what isn't in the task.

## 5. When a test fails and you think it's wrong

Don't edit it, skip it, loosen it, or special-case the app to satisfy it.
Stop and tell the engineer:

1. The EX-ID or step row
2. What it expects
3. What the app does, and why you think the spec might be wrong
4. What you'd change

The engineer decides: they may check with the FDE, or make the call and
record it in the plan's decision log. Changing a locked test or a spec is
always a separate pull request a person reviews, never a change you make
yourself.

## 6. Finish each pull request

- `node scripts/prose/journey-check.mjs --check --coverage` passes
- The task's journey tests pass: `npx playwright test -c playwright.prose.config.ts`
- The pull request description lists the EX-IDs it makes pass, links the
  Playwright recordings for each journey touched, and lists anything you
  raised in step 5
- No locked test, spec file or `journeys.json` changed (`journeys.json` only
  via `--emit` after an approved spec change)

## Done for the story

- Every EX-ID has a passing locked journey test, on desktop and phone
- The tests pass on staging
- The FDE has been told it's on staging (their click-through feedback becomes new examples or bugs; it doesn't block release)
- `plan.md` decision log is up to date
