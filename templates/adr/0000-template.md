# 0000. [Short noun phrase naming the decision]

> Copy to `docs/adr/NNNN-short-name.md` with the next number. Write it in the
> same pull request as the change it decides, so reviewers see both. The ADR
> owner (whoever signs off architecture) approves ADRs as code owner of `docs/adr/`.
>
> An ADR captures one significant, hard-to-reverse decision and why. Not every
> decision needs one. Write one when a plan surfaces a choice with lasting
> architectural consequences: a new dependency, a data model that's expensive
> to change later, a pattern other work will follow, a trade-off a future
> engineer (or agent) would otherwise have to re-derive or, worse, quietly
> reverse.
>
> Short by design. It records the decision and the why, not the
> implementation. Once Accepted, don't edit the decision: write a new ADR that
> supersedes it, and update this one's Status.
>
> Decisions about Sentir itself or shared across clients (infrastructure,
> platform choices) live in the SDO Confluence space, not in a client repo.
> Link to them from here when they apply.

| | |
|---|---|
| Status | Proposed / Accepted / Superseded by [NNNN](NNNN-name.md) / Deprecated |
| Date | [date, e.g. 14 Dec 2026] |
| Owner | |
| Story or card | ST-x.x, Jira link |
| Build plan | `specs/<story>/plan.md` |
| Supersedes | [NNNN](NNNN-name.md), or none |

## Context

What forces this decision: the constraints, requirements and situation.
Written so someone with no memory of the discussion can follow why it came up.

## Decision

The choice itself, plainly, in one or two sentences. Not the options or the
debate.

## Consequences

What gets easier and what gets harder. A decision with no downsides listed
usually hasn't been looked at closely enough.

**Positive**

-

**Negative**

-

**Things to watch**

-

## Alternatives considered

| Option | Why it was considered | Why it wasn't chosen |
|---|---|---|
| | | |

## For agents

One or two lines an agent must follow because of this decision, e.g. "Tenant
isolation is enforced by Postgres row-level security. Never filter by tenant
in application code instead." Agents read this folder before any
architectural change and never contradict an Accepted ADR without raising it.
