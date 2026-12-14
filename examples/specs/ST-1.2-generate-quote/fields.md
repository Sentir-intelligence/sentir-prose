# ST-1.2 fields

> Worked example. See `specs/_template/fields.md` for how to fill this in.

| Field | Type | Unit | Min | Max | Decimals | Required | Empty means |
|---|---|---|---|---|---|---|---|
| upload.files | file | PDF, 50 MB each | 1 | 20 | | yes | not allowed |
| room.name | text | | | | | yes | not allowed |
| room.area | number | m² | 0.01 | 10000 | 2 | yes | not measured yet: Confirm rooms stays disabled |
| line.unitPrice | money | AUD | 0.01 | | 2 | no | Price needed: total marked incomplete, quote can't be sent |
| quote.validUntil | date | | | | | yes | not allowed |
| job.status | choice: draft, quoted, won, lost | | | | | yes | not allowed |
