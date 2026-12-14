---
name: "prose-prototype"
description: "Use when a Sentir forward deployed engineer wants a clickable HTML prototype of a user story built from its step table, fields table and acceptance examples."
---

# Prose: prototype a user story

The prototype shows the client and the full-stack engineer how a story **behaves**. Figma already shows how it looks. Your job is to build a click-through that follows the story's tables exactly, so the behaviour the FDE signed off is the behaviour people see. A prototype that improvises flow is worse than none, because people will trust it.

**Core rule: build what the tables say, nothing more. Where the tables are silent, stop and list the gap. Never fill it with a sensible default.**

## Inputs

From `specs/<story>/` (or pasted by the FDE):

- `story.md`: the user story, its JTBD and the client quote it came from
- `journeys.md`: the step table for the happy path and every unhappy path
- `fields.md`: every input and editable column, with type, unit, limits and what empty means
- `acceptance.md`: the acceptance examples (Given / When / Then) with IDs
- The client's theme: the CSS custom properties for light and dark from the client's `globals.css` (for FIVIC, from the fivic-ui registry)
- Figma frame links or screenshots for layout

If `journeys.md` or `fields.md` is missing, stop and ask for it. Don't build from Figma alone; boards don't carry guards.

## Before building: check the tables

Read everything, then report to the FDE before writing any code:

- Steps with no trigger, no next step, or no Back / Cancel answer
- **Only if** or **Never** cells that are empty or marked open
- Buttons or links visible in Figma with no matching row in a step table
- Inputs in Figma with no row in `fields.md`
- Acceptance examples that point at a step or field that doesn't exist

If there are gaps, ask the FDE to fill them. If they want to go ahead anyway, build with each open transition **disabled** and listed as open in the review panel. Never guess.

## How to build it

**One self-contained HTML file.** Markup, styles and script in one file, no external requests (no CDNs, fonts, analytics or images from other servers). It has to open from an email attachment or a shared link and work.

**The flow lives in one place.** Write the journeys as a single data structure copied from `journeys.md`, row for row, and drive every screen from it:

```js
const JOURNEYS = {
  H: {
    "H.2": {
      frame: "ST-1.2 H.2 Upload plans",
      on: {
        CONTINUE: { onlyIf: "filesUploaded >= 1", does: "save files", next: "H.3" },
      },
      back: { to: "H.1", keep: ["files"] },
      never: ["continue with no files"],
    },
  },
};
```

- Keep the table's wording in the data (`onlyIf`, `does`, `never`) so a reviewer can check it against `journeys.md` line by line.
- Screens send events (`CONTINUE`, `BACK`, `CANCEL`). They never navigate on their own.
- A transition fires only if its guard passes. A button whose guard fails is disabled, not hidden, unless the step table says hidden.
- No auto-advance unless the step table says so. Unstated means wait for the user.
- Every button and link maps to exactly one event in the current step. If one doesn't, don't draw it.
- No extra screens, shortcuts, confirmations or steps.

**Unhappy paths must be reachable.** Add a scenario switcher in the review panel (below) that sets the mock data so each unhappy path can be triggered on demand: `U1 Supplier price missing`, `U2 Upload fails`, and so on. Name scenarios after the journey rows.

**Inputs follow `fields.md` exactly.**

| Type | Build as |
|---|---|
| number | `<input type="number">` with `min`, `max` and `step` from the table, unit shown as fixed text beside it, never typed |
| money | number input with the currency shown separately, `step="0.01"` |
| date / datetime | `<input type="date">` / `datetime-local` |
| choice | `<select>` (or segmented buttons for two to five options) with exactly the listed options |
| yes/no | checkbox or switch |
| text | `<input type="text">` or `<textarea>`, only where the table says text |

Store values in state as clean primitives: numbers as numbers, yes/no as booleans, dates as ISO strings, empty as `null` (never 0, never ""). Never store a display string like `"12 m²"`.

**Mock data** matches the field types and uses made-up names and figures, never real client data, so the file is safe to share.

**Look.** Use the client's theme variables (`var(--primary)`, `var(--card)` and so on) in plain CSS, both light and dark. Match the Figma layout closely enough to be recognisable; the prototype is judged on behaviour, not pixels. Follow the client's AGENTS.md on colour roles and type, and the prose-figma house rules on copy: no help text, Australian English, sentence case, no em dashes.

## Review panel

A panel docked to the side, collapsed by default and opened with a small toggle, for the FDE, client and engineer. It's the only place prototype mechanics appear on screen:

- Current journey and step ID, and the frame name
- The events available now, each with its guard and whether it passes
- Scenario switcher for unhappy paths
- The acceptance examples for this step, by ID
- Current state as JSON, so reviewers can see numbers are numbers and empty is `null`
- Open items: any transition disabled because its guard or behaviour was left open
- Light / dark toggle

This keeps the screens themselves free of help text.

## Check it before handing it over

Walk every acceptance example in the prototype. If you can run a browser (Claude Code with Playwright, or a browser tool), do it for real and record each journey. Otherwise trace each example through `JOURNEYS` by hand. Report:

| Example | Scenario | Clicks | Result |
|---|---|---|---|
| EX-014 | U1 Supplier price missing | Upload, Continue, Generate | Pass: total marked incomplete, Send disabled |

If an example fails, fix the prototype. If the example and the step table disagree, **don't change either**. Report the conflict and let the FDE decide. (You're working for the FDE here; they own the tables.)

Building often shows that the flow itself is wrong. When it does, propose the change to `journeys.md` (row, old, new, why) for the FDE to approve, then update the prototype. Never change the tables quietly to fit the prototype.

## Hand back to the FDE

- The HTML file (publish it as a shareable page if the FDE wants a link for the client)
- The coverage report: every step row with its screen, every acceptance example with pass or fail
- Open items and proposed table changes
- Journey recordings, if you could record them

The prototype is throwaway. The tables are what the engineer builds from; the prototype is how everyone agrees the tables are right.