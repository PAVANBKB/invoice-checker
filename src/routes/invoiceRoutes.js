const router = require('express').Router();
const multer = require('multer');
const c = require('../controllers/invoiceController');
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });
router.post('/analyze', upload.single('invoice'), c.analyze);
router.post('/:id/approve', c.approve);
router.get('/', c.list);
module.exports = router;
