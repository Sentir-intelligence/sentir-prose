# ST-x.x acceptance examples

> Written by the FDE before handover. These are the acceptance criteria,
> written as examples: one behaviour each, pass or fail, in the words and
> button labels the user sees. The engineer turns each row into a locked
> journey test with the ID at the start of its name (`EX-004 back keeps
> files`), and the FDE approves that list before implementation starts.
>
> - **ID:** `EX-` and three digits, unique across the whole repo. Never reuse
>   an ID, even after a row is removed.
> - **Step:** a journey (`U1`), a step (`H.2`), several (`H.2, U1`) or a range
>   (`H.1 to H.4`).
> - **Guardrail:** the Brief's guardrail IDs this example proves (`G1`), or
>   blank.
>
> Cover, for every journey: the happy path, empty, bad input, failure,
> permissions, and one example per guardrail. Every bug that reaches staging
> or production adds a row here, so it can't come back.
>
> These are acceptance examples, not AI evals. If the story includes an AI
> feature (search, drafting, extraction), its evals are graded over several
> runs against real client material and live in their own file.

| ID | Step | Guardrail | Given | When | Then |
|---|---|---|---|---|---|
| EX-001 | H.1 to H.x | | | | |
