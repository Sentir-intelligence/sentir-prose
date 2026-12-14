# ST-1.2 acceptance examples

> Worked example. See `specs/_template/acceptance.md` for how to fill this in.

| ID | Step | Guardrail | Given | When | Then |
|---|---|---|---|---|---|
| EX-001 | H.1 to H.4 | | A job with two PDF plans and a supplier price for every material | The estimator uploads, confirms rooms, selects Send quote, then Send | The quote is sent once and the job shows Quoted |
| EX-002 | H.1 | | 21 PDF files chosen | The estimator looks at Upload | Upload is disabled and the error reads "Choose 20 files or fewer" |
| EX-003 | H.2 | | A detected room with no area | The estimator looks at Confirm rooms | Confirm rooms is disabled until an area is entered |
| EX-004 | H.2 | | Rooms are showing after an upload | The estimator selects Back | Upload plans shows the same chosen files |
| EX-005 | H.4 | G1 | Confirm send is open | The estimator selects Cancel | Nothing is sent and the quote summary shows again |
| EX-006 | U1 | G2 | One material has no supplier price | The quote summary opens | That line shows Price needed, the total is marked incomplete and Send quote is disabled |
| EX-007 | U1.2 | | A line marked Price needed | The estimator enters 0 | Save is disabled |
| EX-008 | U2 | | The second of two uploads fails | The estimator selects Try again | Only the failed file uploads again, and the first is still listed |
| EX-009 | H.2 | | The estimator enters 42.5 as a room's area | Confirm rooms is selected | The saved area is the number 42.5 in m², not text |
