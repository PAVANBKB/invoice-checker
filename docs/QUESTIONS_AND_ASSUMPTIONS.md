# Questions & Assumptions

The council is a real customer, but I could not ask them anything before building. Below are the questions I would ask, and what I assumed instead so I could carry on.

| # | Question I would ask the council | What I assumed instead |
|---|---|---|
| 1 | Which currencies and tax rules (VAT or GST) apply? | One currency per invoice. Tax is a single amount. |
| 2 | What counts as a duplicate: the same invoice number, the same vendor and amount, or the same file? | A duplicate is the same file, or the same vendor and invoice number. |
| 3 | Do you have an approved vendor list and purchase orders to match invoices against? | No. The tool does not check these in this version. |
| 4 | Who approves invoices, and is there a value above which a second approver is needed? | One clerk approves. The tool warns but does not block. |
| 5 | How many invoices arrive each week, in what file types, and how good are the scans? | Hundreds a week as PDF, PNG or JPG, mostly typed, some poor scans. |
| 6 | Do invoices contain sensitive data? Where may data be stored, and which AI providers are allowed? | This is a demo with fictional data only. Data is stored locally in a JSON file. |
| 7 | How should credit notes and part-payments be handled? | A zero or negative total is sent to a human for review. |
| 8 | What error rate is acceptable, and do you need an audit trail? | Anything the tool is unsure about goes to a human. Every record is saved with a timestamp. |
| 9 | Which date format do your suppliers use (day/month or month/day)? | The AI converts dates to YYYY-MM-DD. Anything unclear or invalid is flagged for a human. |
| 10 | What should happen to invoices the AI cannot read at all? | The clerk sees a clear message and enters the details manually (not built yet). |