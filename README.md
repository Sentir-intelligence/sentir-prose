# Sentir Prose

Prose is where intent starts. This repo turns it into something an agent
can't paraphrase.

It's how Sentir hands a user story from the forward deployed engineer (FDE),
who holds the client's business context, to the full-stack engineer, who
builds it with coding agents. It's the same for every client. Each client's
look lives in its own UI registry (fivic-ui for FIVIC); Prose is the
behaviour layer that sits beside it.

Like fivic-ui, it's a shadcn registry and the registry is just this public
GitHub repo: nothing to build, deploy or keep running. It holds process only:
templates, scripts, hooks and skills. No client data, ever.

## The problem it fixes

Our agents get the look right and the behaviour wrong. Screens and buttons
match Figma; steps lead to the wrong place, Back loses what you entered,
transitions fire when they shouldn't.

- **Look reaches agents as structure; behaviour reaches them as prose.**
  Tokens, components and variables get copied faithfully. User stories, notes
  and prototype arrows get reinterpreted, and Figma's MCP passes visuals by
  default but not behaviour.
- **Models are weakest exactly where flows live.** They recover screens and
  states well, and the conditions that allow a transition, and what happens
  when it fires, badly. Every PRD to spec to plan retelling loses more of it.
- **Nothing fails when the flow is wrong.** A wrong transition looks fine in
  a screenshot. And when agents are given tests, a good share of the time
  they change the tests to pass.

So Prose writes behaviour down as structure a person decides, generates the
flow from it, and checks it with tests the agent can't change.

## How it works

**FDE: owns what correct looks like**

1. Client transcripts (Granola, NotebookLM) into a job to be done and user
   stories, in the Product Brief on Confluence.
2. Per story, `specs/ST-x.x-name/`:
   - `story.md`: the story, its job and the client quote it came from
   - `journeys.md`: a step table for the happy path and every unhappy path,
     with **Only if** (the guard), **Back / Cancel** and **Never** decided by
     a person, not an agent
   - `fields.md`: every input's type, unit, limits and what empty means
   - `acceptance.md`: Given / When / Then examples with EX-IDs. These are the
     acceptance criteria.
3. Journey boards in Figma, left to right, happy then unhappy paths
   (`prose-figma` skill).
4. A click-through prototype built exactly from the tables (`prose-prototype`
   skill), checked against every example.
5. Finished in full: desktop and phone, light and dark.

**Full-stack engineer: owns how it's built and enforced**

1. A 30 minute handover: recordings, tables, questions.
2. `plan.md` in a pull request: data and APIs, the test list, tasks, scope.
3. Journey tests first, one per EX-ID. The FDE approves the list, the
   engineer adds `.approved`, and the tests are locked.
4. Agents build each journey's flow from the generated `journeys.json`,
   one small pull request at a time (`prose-build` skill).
5. Done when the locked tests pass on staging and the FDE has clicked through.

The tests are the contract. "Back keeps the uploaded files" is an assertion,
not a sentence, so no one can paraphrase it away.

## Install into a client repo

Once per repo, after the client's UI registry:

```bash
npx shadcn add Sentir-intelligence/sentir-prose/rules           # PROSE.md at the root
npx shadcn add Sentir-intelligence/sentir-prose/specs           # specs/_template/
npx shadcn add Sentir-intelligence/sentir-prose/example         # worked example in _example/
npx shadcn add Sentir-intelligence/sentir-prose/journey-check   # scripts/prose/
npx shadcn add Sentir-intelligence/sentir-prose/journey-tests   # playwright.prose.config.ts
npx shadcn add Sentir-intelligence/sentir-prose/guard           # Claude Code hook
npx shadcn add Sentir-intelligence/sentir-prose/ci              # GitHub Actions
npx shadcn add Sentir-intelligence/sentir-prose/build-skill     # prose-build for engineers
npx shadcn add Sentir-intelligence/sentir-prose/fde-skills      # prose-figma, prose-prototype
```

Pin to a tag so a change here can't break a sprint:
`npx shadcn add Sentir-intelligence/sentir-prose/journey-check#v0.1.0`.
Check updates with `--diff` first.

Then, by hand:

1. **CLAUDE.md** points at both rule files rather than repeating them:
   ```markdown
   Read AGENTS.md (look) and PROSE.md (behaviour) before any work.
   For a handed-over story in specs/, use the prose-build skill.
   ```
2. **Hook:** merge `.claude/prose-settings.example.json` into
   `.claude/settings.json`. In the FDE's own sessions, set `PROSE_ROLE=fde`
   (in `.claude/settings.local.json` under `env`) so they can edit specs.
3. **CI:** make the `specs`, `locks` and `journeys` jobs required checks on
   main, create the labels `prose:tests-approved` and `prose:specs-approved`,
   and set `PROSE_BASE_URL` to your preview or staging URL.
4. **CODEOWNERS:** copy `.github/CODEOWNERS.prose.example` into
   `.github/CODEOWNERS` with the FDE's handle and turn on code owner reviews.
   A label can be added by anyone with write access; a required review can't
   be skipped.

## Day to day

```bash
cp -r specs/_template specs/ST-1.3-short-name           # FDE, new story
node scripts/prose/journey-check.mjs --emit              # after any spec change
node scripts/prose/journey-check.mjs --check --coverage  # what CI runs
npx playwright test -c playwright.prose.config.ts        # journey tests
touch tests/journeys/ST-1.3-short-name/.approved         # engineer, once the FDE approves the test list
```

## The rules that matter most

**A person decides the guards.** Only if and Never are where models fail, so
the check rejects them blank, `?`, `TBD` or `open`. `always` and
`nothing extra` are fine; they're decisions.

**The flow is generated, not written.** `journeys.json` comes from
`journeys.md` and the app's flow module comes from `journeys.json`. One
source, the same pattern as fivic-ui's tokens and `sync-globals.mjs`.

**Locked tests are enforced three times.** A Claude Code hook blocks the edit,
CI rejects the change without the FDE's label, and CODEOWNERS requires the
FDE's review. A rule in a prompt is a guideline; these are checks.

**Agents escalate instead of working around.** The hook's message and the
skill both tell the agent what to do when a test looks wrong: quote it, say
what the app does, propose a change, stop. In published testing, giving
agents that way out cut test gaming sharply for some models; the locks cover
the rest.

**One field, one kind of value.** A number and its unit never share a box.
Downstream, free text can't be totalled, sorted or validated.

## For maintainers

- Change a template or script here, never in a client repo. If a client needs
  something different, add it here so every client gets it.
- Test before tagging:
  ```bash
  node scripts/journey-check.mjs --specs examples/specs --check
  ```
- Edit `examples/specs/.../*.md`, then run
  `node scripts/journey-check.mjs --specs examples/specs --emit` to refresh
  the example's `journeys.json`.
- Tag and push: `git tag v0.1.0 && git push --tags`.

## Status

`v0.1.0`, draft. Run it on two or three stories, compare flow bugs reaching
staging and pull request cycle time against the old way, and cut anything
nobody reads or no test depends on.

Still open:

- An AI evals template for stories with AI features (graded over several runs
  against real client material), separate from acceptance examples.
- A brand lint for client UI registries (no raw colour values, no opacity for
  disabled, no `uppercase`), so AGENTS.md rules are checks too.
