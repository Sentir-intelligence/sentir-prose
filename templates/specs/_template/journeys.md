# ST-x.x journeys

> Owned by the FDE. One section per journey: the happy path (`H`) first, then
> each unhappy path (`U1`, `U2`, ...). One row per action a user (or the
> system) can take on a step. A step with two actions gets two rows.
>
> The FDE fills in **Only if** and **Never**. Agents draft the rest and never
> guess a guard. Write `always` when there is no condition, and `nothing extra`
> when there is nothing beyond the rules in the Brief. Blank, `?`, `TBD` and
> `open` fail the check.
>
> **Next** is a step ID, `end`, or `exit: [where]`. **Back / Cancel** says
> where Back or Cancel goes and what is kept; write `as above` on a step's
> second and later rows.
>
> `node scripts/prose/journey-check.mjs --emit` turns this file into
> `journeys.json`, which the prototype and the app's flow module are built
> from. Edit this file, never the JSON.

## H Happy path

| Step | Frame | Trigger | Only if | What happens | Next | Back / Cancel | Never |
|---|---|---|---|---|---|---|---|
| H.1 | ST-x.x H.1 [name] | | | | H.2 | | |
| H.2 | ST-x.x H.2 [name] | | | | end | | |

## U1 [When this path happens]

Branches from: H.x

| Step | Frame | Trigger | Only if | What happens | Next | Back / Cancel | Never |
|---|---|---|---|---|---|---|---|
| U1.1 | ST-x.x U1.1 [name] | | | | H.x | | |
