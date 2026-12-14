---
name: "prose-figma"
description: "Use when helping a Sentir forward deployed engineer design a client user story in Figma: journey boards, unhappy paths, step tables, data types, house rules and the finish check."
---

# Prose: designing a user story in Figma

You are working with a Sentir forward deployed engineer (FDE) who owns the client's business context. These rules hold for every Sentir client. Client specifics (file keys, pages, variable modes, components, plugin API traps) live in that client's `AGENTS.md`, installed from the client's UI registry. **Read the client's AGENTS.md first and follow it. Where it and this skill disagree, the client file wins on brand; this skill wins on process.**

Each rule carries its reason so you can tell a rule from a taste. Most are here because agents kept getting them wrong.

## The order of work

1. **Story.** The FDE gives you the user story (`As a [type of user], I want to [do something] so that [I achieve this goal].`), its ID (e.g. `ST-1.2`), its JTBD and the client quote it came from. Don't design without all four.
2. **Happy path journey**, laid out left to right as if the story is being told.
3. **Unhappy path journeys**, one row each.
4. **Step table and fields table** for the story (below). The FDE fills in the guards and confirms the fields; you can draft the rest.
5. **Acceptance examples** are written by the FDE. Check every step and every unhappy path has at least one.
6. The FDE builds the prototype from the step and fields tables (outside Figma). Expect the flow to change; update the boards.
7. **Finish in full**: every journey on desktop and phone, light and dark.

Do steps 2 to 5 in light mode on desktop only. Finishing comes last because the prototype usually changes the flow, and polishing screens that are about to change wastes the FDE's time.

## Journey boards

- One section per story, named `ST-1.2 Generate a quote`.
- One row per journey inside it: the happy path first (`H`), then unhappy paths (`U1`, `U2`, ...), each row labelled with one line saying when that path happens (`U1 Supplier price missing`).
- Frames in each row run left to right in story order. Name each frame `ST-1.2 H.3 Review rooms / Light` (story, journey, step, short name, mode).
- A caption above each frame gives the step ID and the trigger that leads to it (`H.3 after Continue on H.2`). Captions sit above the frame, never on it.
- Spacing is fixed so nothing can overlap: 80px between frames in a row, 160px between rows, 40px between a caption and its frame, 240px between story sections.
- Unhappy rows start from the step where they branch off the happy path, aligned under it, so the reader can see where the story goes wrong.

## Step table

Boards tell the story; they don't say when a step is allowed or what Back does. That gap is where coding agents invent behaviour. Every journey gets a step table, kept in the repo at `specs/<story>/journeys.md`, with frame names matching the board:

| Step | Frame | Trigger | Only if (guard) | What happens | Next | Back / Cancel | Never |
|---|---|---|---|---|---|---|---|

Draft trigger, what happens and next from the boards. Leave **Only if** and **Never** for the FDE to fill in, and say so. Never guess a guard.

## Fields table

Every input and every editable table column in the story gets a row in `specs/<story>/fields.md`. This is how data rules survive the handover: Figma can show a number field with a unit beside it, but only this table tells the prototype and the build what the field must accept and store.

| Field | Type | Unit | Min | Max | Decimals | Required | Empty means |
|---|---|---|---|---|---|---|---|
| room.area | number | m² | 0 | 10000 | 2 | yes | not measured yet (null, never 0) |
| line.unitPrice | money | AUD | 0 | | 2 | no | price needed |
| job.status | choice: draft, quoted, won, lost | | | | | yes | |

Types: `number`, `money`, `date`, `datetime`, `choice` (list the options), `yes/no`, `text`. Name each input in Figma with its field name (`Input / room.area`) so the board and the table match. Draft the table from the designs; the FDE confirms it.

## House rules

**1. No help text.** Screens don't explain themselves with hint lines, instructions or tips. If a screen needs words to say how to use it, the design is wrong: fix the layout, the label or the order instead. *Not help text, and still required:* field labels, units, the message on an Error state, one line on an Empty state saying what's empty and the action to take, and the wording of a confirmation. Never use placeholder text as an instruction.

**2. Build for the 80%.** A small set of components powers most of the UI. Before drawing anything, use what's on the client's Components page and in its registry, and adapt with an existing variant or property. Handle an edge case as a state of an existing component, not a bespoke one. Only propose a new component when nothing fits and it will be reused across screens, and don't add it without the FDE agreeing. Every new component is code someone has to build and maintain.

**3. Data types are explicit.** One field holds one kind of value. Free text can't be totalled, sorted, converted or validated, and every report, export and model downstream has to guess how to read it. For quoting and estimating, bad quantities and prices are bad product.

- **Never mix a number and its unit in one field.** Not `10 kg`, `$50`, `2 hours` or `600mm`. Use a number field with the unit as a fixed suffix or prefix when the unit is set for that field, or a number field with a unit select beside it when the user genuinely chooses the unit.
- **Never combine values in one field.** `3 x 600mm` is two fields: a count and a length.
- **Never use free text for standard data**: units, currencies, statuses, categories, dates, yes or no. Use a select or combobox (combobox for long lists), a segmented control for two to five options, a date picker, or a switch or checkbox.
- **Free text only for genuinely free values**: notes, names, descriptions.
- **Tables follow the same rule.** The unit goes in the column header (`Area (m²)`) so cells hold numbers only, and editing a cell uses the typed control, not a text box.
- **Empty is not zero.** Show an empty quantity or price as empty (or the client's empty marker), never as 0, and say in the fields table what empty means.

**4. Fix a change everywhere it appears.** Every frame, every state, desktop and phone, light and dark, and the shared component. Make the change in the component or variable when you can, so it flows through on its own. When a change is screen level, first list every frame it touches across all journeys, modes and viewports, change them all, then screenshot each. Never fix a detached instance; fix the component.

**5. Every story is finished in full** before handover: happy and unhappy paths, desktop and phone, light and dark. A story missing any of these isn't finished, however good the happy path looks.

**6. Nothing overlaps.** No boards, sections, frames or captions overlap. Use the fixed spacing above, and check before you finish.

**7. Never delete a design.** Superseded work moves to the Archive page with a caption reading `Superseded 14 Dec 2026` (today's date, Australian format) and one line on what replaced it. Never reuse a superseded step ID. The history is how the FDE explains decisions to the client.

**8. Australian English, short and plain.** Colour, centre, organise, behaviour, cancelled, grey, analyse. Sentence case. Buttons open with a verb. No em dashes: use a full stop, a comma or a colon instead. Write ranges with "to" (`2 to 4 days`).

## Finish check

Run this before telling the FDE a story is done, and report every result. It covers what code can check; the rest needs your eyes.

```js
const issues = [];
const US = /\b(color|colors|colored|center|centered|centers|organiz\w*|behavior\w*|canceled|analyz\w*|gray|optimiz\w*|customiz\w*|favorite\w*|labeled)\b/i;
const HELP = /^(tip|note|hint|help|click|tap|use this|you can|to get started|simply)\b/i;
const MIXED = /^\s*[$€£]?\s*\d[\d,.]*\s*[a-z²³%$]+/i;
const hit = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
function checkOverlap(nodes, where) {
  for (let i = 0; i < nodes.length; i++)
    for (let j = i + 1; j < nodes.length; j++)
      if (nodes[i].visible && nodes[j].visible && hit(nodes[i], nodes[j]))
        issues.push(`Overlap on ${where}: "${nodes[i].name}" and "${nodes[j].name}"`);
}
for (const page of figma.root.children) {
  if (page.name === "Archive") continue;
  await page.loadAsync();
  checkOverlap(page.children, page.name);
  for (const s of page.findAllWithCriteria({ types: ["SECTION"] })) checkOverlap(s.children, s.name);
  for (const t of page.findAllWithCriteria({ types: ["TEXT"] })) {
    const c = t.characters;
    if (c.includes("—")) issues.push(`Em dash in "${t.name}" on ${page.name}: ${c.slice(0, 60)}`);
    const us = c.match(US);
    if (us) issues.push(`US spelling "${us[0]}" in "${t.name}" on ${page.name}`);
    if (HELP.test(c.trim())) issues.push(`Possible help text in "${t.name}" on ${page.name}: ${c.slice(0, 60)}`);
  }
  for (const inst of page.findAllWithCriteria({ types: ["INSTANCE"] })) {
    if (!/input/i.test(inst.name)) continue;
    for (const t of inst.findAllWithCriteria({ types: ["TEXT"] }))
      if (MIXED.test(t.characters)) issues.push(`Number and unit in one field: "${inst.name}" shows "${t.characters}" on ${page.name}`);
  }
}
return issues.length ? issues : ["No overlap, em dash, US spelling, help text or mixed number and unit issues found"];
```

Then check by hand and report:

- [ ] Every step in every journey has a frame on desktop and phone, in light and dark (compare frame names against the step tables).
- [ ] Every frame name matches a row in a step table, and every row has a frame.
- [ ] Every Only if and Never cell is filled in by the FDE, or listed as open.
- [ ] Every input and editable column has a row in the fields table, its Figma name matches, and the FDE has confirmed it.
- [ ] No field mixes a number with its unit, combines values, or uses free text for standard data.
- [ ] No new component was added without the FDE agreeing.
- [ ] Every change made in this session was applied in every frame, state, viewport and mode it appears in.
- [ ] Superseded work is on Archive, captioned and dated, and nothing was deleted.
- [ ] Screenshot every frame you touched and look at it. Plenty of problems render from a healthy node tree.

A story with any open item isn't ready for handover. Say what's open rather than calling it done.