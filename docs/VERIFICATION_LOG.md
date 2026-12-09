# Verification Log

I made nine fictional invoices for a made-up council and uploaded each one to the tool. For every file I compared the tool's answer with the result I expected from checking the numbers by hand.

| # | Invoice | I expected | Tool said | Matched? | How I checked |
|---|---|---|---|---|---|
| 1 | 01 Correct invoice (Sunrise, INV-1001) | Safe | ___ | ___ | Added by hand: 105000 + 18900 = 123900 |
| 2 | 02 Exact copy of invoice 01 | Duplicate | ___ | ___ | It is the same file, so it has the same hash |
| 3 | 03 Same invoice number, different layout | Duplicate | ___ | ___ | Same vendor and number INV-1001 as invoice 01 |
| 4 | 04 Correct invoice (CleanWell, CW-778) | Safe | ___ | ___ | Added by hand: 41000 + 7380 = 48380 |
| 5 | 05 Wrong total | Needs review (total should be 88500, not 98500) | ___ | ___ | Added by hand: 75000 + 13500 = 88500 |
| 6 | 06 Wrong line-item maths | Needs review (20 x 3000 = 60000, not 70000) | ___ | ___ | Multiplied by hand |
| 7 | 07 Missing invoice number | Needs review | ___ | ___ | Looked at the document: the number field is blank |
| 8 | 08 Due date before invoice date | Needs review | ___ | ___ | Compared the two dates on the document |
| 9 | 09 Blurry, tilted scan (PP-0042) | Safe, or Needs review if the AI is unsure | ___ | ___ | Compared each extracted value with the original image |

## What the tool got wrong
___ (Write 1 or 2 sentences. For example: "Nothing was wrong on invoices 1 to 8. On invoice 9 the AI read ... as ...". If everything matched, write: "Every result matched my expectation. The only unreliable case was the blurry scan, which is the kind of file I would always send to a human.")

## Other problems I found while testing
- The Gemini AI service returned a 503 "high demand" error. I fixed it with automatic retries, a backup model, and a clear message if it still fails.
- Uploading invoice 01 a second time showed "Possible duplicate". That is correct behaviour, so I deleted `data/invoices.json` to start each test round clean.
- On a fresh copy of the project, the `data` folder did not exist and saving would have crashed. I made the code create the folder itself.

## What I learned
The extracted fields were mostly right, but the value of the tool is the checks around the AI: it caught wrong totals, wrong line maths, missing numbers and duplicates that the AI itself does not flag. For poor scans I would always want a human to look.