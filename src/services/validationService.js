// Deterministic checks. This is what decides "safe" vs "needs a human look".
const TOL = 0.02;
const near = (a, b) => Math.abs(a - b) <= TOL;
exports.validate = (d, duplicateOf) => {
  const issues = [];
  const add = (level, field, message) => issues.push({ level, field, message });
  const li = Array.isArray(d.lineItems) ? d.lineItems : [];
  ['vendor', 'invoiceNumber', 'invoiceDate', 'total'].forEach((f) => {
    if (d[f] == null || d[f] === '') add('error', f, `Missing ${f}`);
  });
  if (!li.length) add('error', 'lineItems', 'No line items found');
  Object.entries(d.confidence || {}).forEach(([f, v]) => {
    if (typeof v === 'number' && v < 0.8)
      add('warning', f, `Low read confidence (${v}) - check against the document`);
  });
  li.forEach((x, i) => {
    if (
      x.quantity != null &&
      x.unitPrice != null &&
      x.amount != null &&
      !near(x.quantity * x.unitPrice, x.amount)
    )
      add(
        'error',
        'lineItems',
        `Line ${i + 1}: qty x price (${(x.quantity * x.unitPrice).toFixed(2)}) does not equal amount (${x.amount})`
      );
  });
  const sum = li.reduce((s, x) => s + (Number(x.amount) || 0), 0);
  if (d.subtotal != null && li.length && !near(sum, d.subtotal))
    add('error', 'subtotal', `Line items add to ${sum.toFixed(2)} but subtotal is ${d.subtotal}`);
  if (d.subtotal != null && d.total != null && !near(d.subtotal + (d.tax || 0), d.total))
    add(
      'error',
      'total',
      `Subtotal + tax = ${(d.subtotal + (d.tax || 0)).toFixed(2)} but total is ${d.total}`
    );
  if (d.total != null && d.total <= 0)
    add('error', 'total', 'Total is zero or negative (credit note?)');
  const inv = Date.parse(d.invoiceDate),
    due = Date.parse(d.dueDate);
  if (d.invoiceDate && isNaN(inv)) add('error', 'invoiceDate', 'Invoice date is not a valid date');
  if (!isNaN(inv) && inv > Date.now())
    add('warning', 'invoiceDate', 'Invoice date is in the future');
  if (!isNaN(inv) && !isNaN(due) && due < inv)
    add('error', 'dueDate', 'Due date is before invoice date');
  if (duplicateOf)
    add(
      'duplicate',
      'invoiceNumber',
      `Possible duplicate of an invoice already uploaded (id ${duplicateOf.id}, status ${duplicateOf.status}). Do NOT pay without checking.`
    );
  let verdict = 'safe';
  if (issues.some((i) => i.level === 'duplicate')) verdict = 'duplicate';
  else if (issues.length) verdict = 'needs_review';
  return { verdict, issues };
};
