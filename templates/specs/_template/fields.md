# ST-x.x fields

> Owned by the FDE. One row per input and per editable table column in this
> story. The Figma input is named after the field (`Input / room.area`).
>
> **Type** is one of: `number`, `money`, `date`, `datetime`, `yes/no`, `text`,
> `file`, or `choice: a, b, c` (list every option).
>
> - `number` and `money` need a **Unit** (`m²`, `mm`, `AUD`) and **Decimals**.
>   The unit is shown beside the field, never typed into it.
> - **Required** is `yes` or `no`.
> - **Empty means** says what an empty value means to the user. Empty is
>   stored as `null`, never `0` and never `""`. Write `not allowed` if the field
>   can't be empty.
>
> Free text only for genuinely free values: notes, names, descriptions. A
> number and its unit never share a field, and values are never combined
> (`3 x 600mm` is a count and a length).

| Field | Type | Unit | Min | Max | Decimals | Required | Empty means |
|---|---|---|---|---|---|---|---|
| | | | | | | | |
