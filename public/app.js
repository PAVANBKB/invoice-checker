// Safety: stops text from the AI being treated as HTML code
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const label = { safe: 'Checks passed - safe to approve', needs_review: 'Needs a human look', duplicate: 'Possible DUPLICATE' };

const btn = document.getElementById('go');
const msg = document.getElementById('msg');
const out = document.getElementById('out');

btn.onclick = async () => {
  const f = document.getElementById('file').files[0];
  if (!f) { msg.textContent = 'Choose a file first'; return; }

  // Show loading state: spinner + disabled button
  msg.innerHTML = '<span class="spinner"></span>Analyzing, please wait...';
  btn.disabled = true;
  out.innerHTML = '';

  try {
    const fd = new FormData();
    fd.append('invoice', f);
    const r = await fetch('/api/invoices/analyze', { method: 'POST', body: fd });
    const j = await r.json();
    if (!r.ok) { msg.textContent = 'Error: ' + j.error; return; }
    msg.textContent = '';
    show(j);
  } catch (e) {
    msg.textContent = 'Could not reach the server.';
  } finally {
    btn.disabled = false;   // always re-enable the button, success or error
  }
};

function show(j) {
  const d = j.data, conf = d.confidence || {};
  const fields = ['vendor','invoiceNumber','invoiceDate','dueDate','currency','subtotal','tax','total'];
  out.innerHTML = `<div class="card">
    <span class="badge ${j.verdict}">${label[j.verdict]}</span>
    <h3>Extracted fields</h3>
    <table>${fields.map(k => `<tr><th>${k}</th><td>${esc(d[k])}</td><td>${conf[k] != null ? 'confidence ' + esc(conf[k]) : ''}</td></tr>`).join('')}</table>
    <h3>Line items</h3>
    <table><tr><th>Description</th><th>Qty</th><th>Unit price</th><th>Amount</th></tr>
    ${(d.lineItems || []).map(x => `<tr><td>${esc(x.description)}</td><td>${esc(x.quantity)}</td><td>${esc(x.unitPrice)}</td><td>${esc(x.amount)}</td></tr>`).join('')}</table>
    <h3>Checks</h3>
    ${j.issues.length ? '<ul>' + j.issues.map(i => `<li class="${i.level === 'warning' ? 'warning' : 'error'}"><b>${esc(i.field)}</b>: ${esc(i.message)}</li>`).join('') + '</ul>' : '<p>All checks passed.</p>'}
    <button id="ok">Approve</button> <span id="ap"></span>
  </div>`;

  document.getElementById('ok').onclick = async () => {
    if (j.verdict !== 'safe' && !confirm('This invoice has issues. Approve anyway?')) return;
    await fetch(`/api/invoices/${j.id}/approve`, { method: 'POST' });
    document.getElementById('ap').textContent = 'Approved (recorded).';
  };
}