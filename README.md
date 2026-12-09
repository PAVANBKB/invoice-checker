# 🧾 The Invoice That Almost Got Paid: Pavan M

> **The AI reads the invoice. Code checks the AI. A human decides.**

## 🎯 The problem, in my words

A city council gets hundreds of supplier invoices a week as PDFs and scans. Clerks retype them, mistakes slip through, and last month one invoice was **paid twice**. The council wants AI to read invoices, but AI can misread a blurry number or invent a value. So the real problem is trust: how does a clerk know what is safe to approve and what needs a human look?

## ❓ Questions I asked (and the answers), and questions I'd still ask

I could not talk to the council, so I wrote the questions I would ask and what I assumed instead. They cover what counts as a duplicate, approval limits, tax and currency, data privacy, handwritten invoices, credit notes and audit needs.

👉 Full list: [docs/QUESTIONS_AND_ASSUMPTIONS.md](docs/QUESTIONS_AND_ASSUMPTIONS.md)

## 📌 Assumptions I made

- One currency per invoice, and tax is a single amount
- A duplicate means the same file, or the same vendor and invoice number
- One clerk approves; the tool warns but does not block
- Anything the tool is unsure about goes to a human
- Demo with fictional data only, no real personal or financial data

## 🛠️ What I built and how to run it

A web tool where a clerk uploads an invoice and sees the extracted fields with a verdict:

| Verdict | Meaning |
|---|---|
| 🟢 **Safe** | All checks passed. The clerk can approve. |
| 🟠 **Needs review** | Something looks wrong. A human should look. |
| 🔴 **Duplicate** | Looks like an invoice already uploaded. Do not pay without checking. |

**🔍 What the code checks after the AI reads the invoice**

- [x] Vendor, invoice number, date and total are present
- [x] Quantity × unit price = line amount
- [x] Line items add up to the subtotal
- [x] Subtotal + tax = total
- [x] Dates are valid and the due date is not before the invoice date
- [x] The AI is confident about what it read
- [x] The same file or the same vendor and invoice number was not uploaded before

**⚙️ Tech:** Node.js, Express, HTML, CSS and JavaScript, Google Gemini (reads the invoice), MVC structure.

**💡 Design choices**

- The AI reads, code decides. AI can be confidently wrong, but maths rules are exact.
- The AI must return null when a value is not clearly visible, so a missing value gets flagged instead of invented.
- The API key stays on the server and never goes to the browser or GitHub.
- If the AI is busy, the server retries, tries a backup model, and then shows a clear message.

**📁 Project structure**

| Folder or file | Job |
|---|---|
| `server.js` | Starts the app |
| `src/routes` | Which URL goes to which function |
| `src/controllers` | Runs the steps in order |
| `src/services` | The AI call and the safety checks |
| `src/models` | Saves and finds invoices |
| `public` | The page the clerk sees |
| `docs` | Questions, assumptions and test results |

**🚀 Run it locally**

1. Run `npm install`
2. Copy `.env.example` to `.env` and add your `GEMINI_API_KEY` (free from Google AI Studio)
3. Run `npm start`
4. Open http://localhost:3000

**⚠️ Known limits:** invoices are saved in a JSON file (a real system needs a database); there is no login and no purchase order matching; blurry or handwritten scans can be misread; free hosting can sleep and erase saved data; the AI service can be temporarily busy.

## 🧪 How I checked it works

I made 9 fictional invoices: correct ones, an exact duplicate, a duplicate with a different layout, a wrong total, wrong line maths, a missing invoice number, a due date before the invoice date, and a blurry tilted scan. I uploaded each one and compared the result with the answer I worked out by hand.

👉 Results, including what went wrong: [docs/VERIFICATION_LOG.md](docs/VERIFICATION_LOG.md)

## 🤖 How I used AI tools

I am a beginner and used **Claude** a lot. It helped generate the first version of the code, the test invoices and the styling, and it explained how the code works. I also used it to fix a Gemini 503 error and an outdated model name.

My part: I ran the project, tested the invoices, found the real problems (a duplicate on re-upload, the 503 error, the model name, a missing `data` folder on a fresh copy), and studied each file so I can explain how an upload flows through the app. I checked the AI's output against the invoices by hand and did not assume it was right. Gemini is also used inside the tool itself to read the invoices.

## 🔮 What I'd do next with more time

- Use a real database and add login with roles
- Match invoices to purchase orders and an approved vendor list
- Let the clerk correct fields, and keep an audit log
- Require a second approver for high-value invoices
- Show where on the document each value was read from

## 🎬 Live Demo
Try the live app here: https://invoice-checker-1-iovp.onrender.com/

The app runs on free hosting, so the first load can take about a minute to wake up.
