# Build plan: ST-x.x [story title]

> Written by the full-stack engineer, in a pull request, before implementation.
> Behaviour is already decided in this folder (`story.md`, `journeys.md`,
> `fields.md`, `acceptance.md`). This plan says how to build it. Don't restate
> or reinterpret the behaviour here: link to the row instead.

| | |
|---|---|
| Story | ST-x.x, see `story.md` |
| Engineer | |
| FDE | |
| Jira | |
| Status | Draft / Approved / Building / On staging / Done |
| Story points | n, with one line on why |

## 1. Approach

Two or three sentences on how this gets built. Name the screens, the flow
module and the data it touches.

## 2. Data and API changes

| Change | Detail | Migration or backfill? |
|---|---|---|
| | | |

Every field comes from `fields.md`, with the type, unit, limits and meaning of
empty it gives. Store clean primitives: numbers as numbers, yes/no as
booleans, dates as ISO strings, empty as `null`.

## 3. Test list (reviewed before implementation)

One locked journey test per acceptance example, named after its ID. Add
technical cases the FDE can't see (timeouts, concurrency, permissions,
partial failure) with a `T-` ID.

| Test | Covers | Level |
|---|---|---|
| `EX-001 happy path generates quote` | EX-001, H.1 to H.5 | e2e |
| `EX-014 supplier price missing` | EX-014, U1, G2 | e2e |
| `T-01 upload times out` | technical | integration |

- [ ] Every example in `acceptance.md` has a test
- [ ] Every guardrail (G-ID) in the Brief has a test
- [ ] Reviewed by an engineer (name, date):
- [ ] Shared with the FDE (for visibility, not approval)

Once reviewed, tests live in `tests/journeys/` and are locked. The
implementing agent can't edit them. Changing one needs a separate pull request
a person reviews.

## 4. Tasks

Each row is one agent prompt or one pull request, small enough to review in
one sitting (roughly an hour of agent work). The first task is always the
locked tests, failing.

| # | Task | Makes pass | Depends on | Status |
|---|---|---|---|---|
| 1 | Journey tests from the approved list (failing) | | | Not started |
| 2 | Flow module: one state machine per journey, generated from `journeys.md` | | 1 | Not started |
| 3 | | | | Not started |

## 5. Agent scope

- **In scope (paths):**
- **Do not touch:** (also enforced by deny rules or hooks, not just listed here)
- **Reuse:** components from the client UI registry, existing services

## 6. Architecture

Accepted ADRs this work relies on (`docs/adr/`), and any new ADR this plan
needs, drafted in this pull request. Most plans need none.

- Relies on:
- New ADR:

## 7. Rollout and rollback

- **Feature flag:** yes / no, name
- **Migration:** what runs, and whether it can be reversed
- **How to revert:** required if any data changes

## 8. Risks

| Risk | Mitigation |
|---|---|
| | |

## 9. Open questions

Ask the FDE about behaviour. If they can't answer in time, the engineer
decides, records it in the decision log below, and tells them.

| Question | Status (Open / Decided) | Decision | Owner |
|---|---|---|---|
| | Open | | |

## 10. Decision log

Add a line whenever something changes during the build, so the next person (or
agent) knows why.

| Date | Decision | Why |
|---|---|---|
| | | |
