// Sends the invoice file to Gemini and asks for strict JSON. The AI only READS; code does the checking.
const PROMPT = `You extract data from invoices. Return ONLY JSON in this shape:
{"vendor":str|null,"invoiceNumber":str|null,"invoiceDate":"YYYY-MM-DD"|null,"dueDate":"YYYY-MM-DD"|null,
"currency":str|null,"lineItems":[{"description":str,"quantity":num|null,"unitPrice":num|null,"amount":num|null}],
"subtotal":num|null,"tax":num|null,"total":num|null,
"confidence":{"vendor":0-1,"invoiceNumber":0-1,"invoiceDate":0-1,"total":0-1}}
Rules: if a value is not clearly visible use null. NEVER guess or calculate missing values. Amounts are plain numbers.
Confidence is how sure you are the text was read correctly (blurry/handwritten = low).`;

// Pause helper: await sleep(2000) waits 2 seconds
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// These status codes mean "temporary problem on the AI side", so trying again can help
const RETRY_CODES = [429, 500, 503, 504];

async function callGemini(model, key, buffer, mimeType) {
  return fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: PROMPT }, { inline_data: { mime_type: mimeType, data: buffer.toString('base64') } }] }],
      generationConfig: { responseMimeType: 'application/json' }
    })
  });
}

exports.extract = async (buffer, mimeType) => {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('GEMINI_API_KEY is not set');

  // Try the main model first, then a backup model
    const models = [
    process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
    process.env.GEMINI_FALLBACK_MODEL || 'gemini-3.5-flash'
  ];

  for (const model of models) {
    for (let attempt = 1; attempt <= 3; attempt++) {
          const res = await callGemini(model, key, buffer, mimeType);
        console.log('Gemini', model, 'attempt', attempt, 'status', res.status);

      if (res.ok) {
        const json = await res.json();
        const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) throw new Error('AI returned no content');
        return JSON.parse(text.replace(/```json|```/g, '').trim());
      }

      if (res.status === 404) break;                       // model name not found: try the next model
      if (!RETRY_CODES.includes(res.status)) {             // other errors (bad key, bad file): retrying will not help
        throw new Error('AI service error ' + res.status);
      }
      await sleep(attempt * 2000);                         // wait 2s, then 4s, then 6s before the next try
    }
  }

  // All tries failed: send a clean message instead of the raw error
  const err = new Error('The AI service is busy right now. Please wait a minute and upload the invoice again.');
  err.status = 503;
  throw err;
};