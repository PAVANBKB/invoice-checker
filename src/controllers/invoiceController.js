const crypto = require('crypto');
const ai = require('../services/aiService');
const { validate } = require('../services/validationService');
const model = require('../models/invoiceModel');
const OK_TYPES = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'];

exports.analyze = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Please upload a file' });
    if (!OK_TYPES.includes(req.file.mimetype))
      return res.status(400).json({ error: 'Only PDF, PNG, JPG or WEBP allowed' });
    const fileHash = crypto.createHash('sha256').update(req.file.buffer).digest('hex');
    const data = await ai.extract(req.file.buffer, req.file.mimetype);
    const id = crypto.randomUUID().slice(0, 8);
    const dup = model.findDuplicate(id, fileHash, data.vendor, data.invoiceNumber);
    const result = validate(data, dup);
    const rec = model.add({
      id,
      fileName: req.file.originalname,
      fileHash,
      data,
      ...result,
      status: 'pending',
      createdAt: new Date().toISOString()
    });
    res.json(rec);
  } catch (e) { res.status(e.status || 500).json({ error: e.message }); 
}
};
exports.approve = (req, res) => {
  const r = model.setStatus(req.params.id, 'approved');
  r ? res.json(r) : res.status(404).json({ error: 'Not found' });
};
exports.list = (req, res) => res.json(model.all());
