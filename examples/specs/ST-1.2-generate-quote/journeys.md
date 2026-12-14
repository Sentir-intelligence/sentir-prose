# ST-1.2 journeys

> Worked example. See `specs/_template/journeys.md` for how to fill this in.

## H Happy path

| Step | Frame | Trigger | Only if | What happens | Next | Back / Cancel | Never |
|---|---|---|---|---|---|---|---|
| H.1 | ST-1.2 H.1 Upload plans | Select Upload with files chosen | 1 to 20 PDF files, each 50 MB or less | Uploads the files, then detects rooms | H.2 | Cancel: back to the job, nothing saved | Start detecting rooms before every file has uploaded |
| H.2 | ST-1.2 H.2 Review rooms | Select Confirm rooms | Every room has a name and an area | Saves the room list | H.3 | Back: H.1, chosen files kept | Change a room's area unless the user edits it |
| H.3 | ST-1.2 H.3 Quote summary | Select Send quote | Every line has a price | Opens Confirm send | H.4 | Back: H.2, confirmed rooms kept | Send without the user confirming |
| H.4 | ST-1.2 H.4 Confirm send | Select Send | always | Sends the quote once and marks the job Quoted | end | Cancel: closes, back to H.3, nothing sent | Send the same quote twice |

## U1 Supplier price missing

Branches from: H.3

| Step | Frame | Trigger | Only if | What happens | Next | Back / Cancel | Never |
|---|---|---|---|---|---|---|---|
| U1.1 | ST-1.2 U1.1 Quote summary, price needed | Select Add price on a line marked Price needed | always | Opens a price field on that line | U1.2 | Back: H.2, confirmed rooms kept | Show an estimated or default price |
| U1.2 | ST-1.2 U1.2 Enter price | Enter a price and select Save | Price is more than 0 | Saves the price and recalculates the total | H.3 | Cancel: line stays Price needed | Enable Send quote while any line says Price needed |

## U2 An upload fails

Branches from: H.1

| Step | Frame | Trigger | Only if | What happens | Next | Back / Cancel | Never |
|---|---|---|---|---|---|---|---|
| U2.1 | ST-1.2 U2.1 Upload failed | Select Try again | always | Uploads the failed files again, keeps the ones that worked | H.2 | Cancel: back to the job, nothing saved | Lose files that already uploaded |
| U2.1 | ST-1.2 U2.1 Upload failed | Select Remove failed files | At least one file uploaded | Continues with the files that worked | H.2 | as above | nothing extra |
