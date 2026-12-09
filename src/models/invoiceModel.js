// Tiny JSON-file store (assumption: low volume demo). Swap for a real DB in production.
const fs = require('fs'),
  path = require('path');
const FILE = path.join(__dirname, '../../data/invoices.json');
const read = () => {
  try {
    return JSON.parse(fs.readFileSync(FILE, 'utf8'));
  } catch {
    return [];
  }
};
const write = (d) => {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(d, null, 2));
};
exports.all = read;
exports.add = (rec) => {
  const d = read();
  d.push(rec);
  write(d);
  return rec;
};
exports.setStatus = (id, status) => {
  const d = read();
  const r = d.find((x) => x.id === id);
  if (r) {
    r.status = status;
    write(d);
  }
  return r;
};
exports.findDuplicate = (id, hash, vendor, number) =>
  read().find(
    (r) =>
      r.id !== id &&
      (r.fileHash === hash ||
        (vendor &&
          number &&
          r.data.vendor &&
          r.data.invoiceNumber &&
          r.data.vendor.toLowerCase().trim() === vendor.toLowerCase().trim() &&
          String(r.data.invoiceNumber).trim() === String(number).trim()))
  );
