# 🧾 The Invoice That Almost Got Paid

**By Pavan M** · Associate Developer challenge for SmartDocs

> **The AI reads the invoice. Code checks the AI. A human decides.**

---

## 🎯 The problem

A city council gets hundreds of supplier invoices a week as PDFs and scans. Clerks retype them, mistakes slip through, and last month one invoice was **paid twice**. The council wants AI to read invoices, but AI can misread or invent values, so the clerk needs a tool they can trust.

## ✅ My solution

Upload an invoice and the tool shows the extracted fields with a clear verdict:

| Verdict | Meaning |
|---|---|
| 🟢 **Safe** | All checks passed. The clerk can approve. |
| 🟠 **Needs review** | Something looks wrong. A human should look. |
| 🔴 **Duplicate** | Looks like an invoice already uploaded. Do not pay without checking. |

## 🔍 What the tool checks

- [x] Vendor, invoice number, date and total are present
- [x] Quantity × unit price = line amount
- [x] Line items add up to the subtotal
- [x] Subtotal + tax = total
- [x] Dates are valid, and the due date is not before the invoice date
- [x] The AI is confident about what it read
- [x] The same file or the same vendor and invoice number was not uploaded before

## 🛠️ Tech

Node.js · Express · HTML, CSS and JavaScript · Google Gemini (reads the invoice) · MVC structure

## 🚀 Run it

```
npm install
```

1. Copy `.env.example` to `.env` and add your `GEMINI_API_KEY` (free from Google AI Studio)
2. Run `npm start`
3. Open http://localhost:3000

## 📁 Project structure

| Folder or file | Job |
|---|---|
| `server.js` | Starts the app |
| `src/routes` | Which URL goes to which function |
| `src/controllers` | Runs the steps in order |
| `src/services` | The AI call (`aiService`) and the safety checks (`validationService`) |
| `src/models` | Saves and finds invoices |
| `public` | The page the clerk sees |
| `docs` | Questions, assumptions and test results |

## 💡 Design choices

- **AI reads, code decides.** AI can be confidently wrong, but maths rules are exact.
- **No guessing.** If a value is not clearly visible, the AI must return null, so it gets flagged instead of invented.
- **Secret key on the server only,** never in the browser or on GitHub.
- **If the AI is busy,** the server retries, then tries a backup model, then shows a clear message. I added this after hitting a 503 error in testing.

## 🧪 How I checked it

I made 9 fictional invoices (correct, duplicate, wrong total, wrong line maths, missing number, wrong dates, blurry scan), uploaded each one, and compared the result with the answer I worked out by hand.

👉 Results: [docs/VERIFICATION_LOG.md](docs/VERIFICATION_LOG.md)

## ❓ Questions and assumptions

I could not ask the council, so I wrote the questions I would ask and what I assumed instead.

👉 See: [docs/QUESTIONS_AND_ASSUMPTIONS.md](docs/QUESTIONS_AND_ASSUMPTIONS.md)

Main assumptions: one currency per invoice · duplicate means same file or same vendor and number · one clerk approves · anything uncertain goes to a human · fictional data only.

## 🤖 How I used AI tools

I am a beginner and used **Claude** a lot. It helped generate the first version of the code, the test invoices and the styling, and explained how the code works. I also used it to fix the 503 error.

My part: I ran the project, tested all nine invoices, found the real problems (duplicate on re-upload, the 503 error, the missing `data` folder on a fresh copy), and studied each file so I can explain how the upload flows through the app. I checked the AI's output against the invoices by hand and did not assume it was right.

## ⚠️ Known limits

- Invoices are saved in a JSON file, so a real system needs a database
- No login and no purchase order matching
- Blurry or handwritten scans can be misread
- Free hosting may sleep or erase saved data
- The AI service can be temporarily busy

## 🔮 Next steps

Database and login · purchase order matching · let the clerk correct fields · audit log · second approver for high-value invoices

## 🎬live Demo

https://invoice-checker-1-iovp.onrender.com/

This runs on free hosting, so the first load can take about a minute to wake up.