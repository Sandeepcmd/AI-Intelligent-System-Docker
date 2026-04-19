const express = require('express');
const router = express.Router();
const { upload, uploadDocument, getDocuments, deleteDocument } = require('../controllers/documentController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/upload', upload.single('file'), uploadDocument);
router.get('/', getDocuments);
router.delete('/:id', adminOnly, deleteDocument);

module.exports = router;
