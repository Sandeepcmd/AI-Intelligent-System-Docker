const multer = require('multer');
const path = require('path');
const Document = require('../models/Document');
const { uploadFile, deleteFile, getFileBuffer } = require('../services/s3Service');
const { extractText } = require('../utils/textExtractor');
const { splitText } = require('../utils/textSplitter');
const { generateEmbeddings } = require('../services/embeddingService');
const { upsertVectors, deleteVectors } = require('../services/pineconeService');
const { extractSkills, updateEmployeeSkills } = require('../services/skillExtractionService');

// Multer config — store in memory for processing
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.docx', '.txt'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, DOCX, and TXT files are allowed'));
    }
  },
});

/**
 * POST /api/documents/upload
 * Upload, process, embed, and store a document
 */
const uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { originalname, buffer, mimetype } = req.file;
    const fileType = path.extname(originalname).replace('.', '').toLowerCase();

    // Step 1: Upload to S3
    const { key, url } = await uploadFile(buffer, originalname, mimetype, 'documents');

    // Step 2: Extract text
    const text = await extractText(buffer, fileType);
    if (!text || text.trim().length < 10) {
      return res.status(400).json({ error: 'Could not extract meaningful text from the file' });
    }

    // Step 3: Split into chunks
    const chunks = splitText(text);

    // Step 4: Generate embeddings
    const embeddings = await generateEmbeddings(chunks);

    // Step 5: Prepare vectors for Pinecone
    const vectors = embeddings.map((embedding, i) => ({
      id: `${key}_chunk_${i}`,
      values: embedding,
      metadata: {
        text: chunks[i],
        documentName: originalname,
        s3Key: key,
        chunkIndex: i,
        organizationId: req.user.organizationId.toString(),
      },
    }));

    // Step 6: Upsert to Pinecone
    const namespace = req.user.organizationId.toString();
    await upsertVectors(vectors, namespace);

    // Step 7: Save document metadata to MongoDB
    const document = await Document.create({
      name: originalname,
      s3Url: url,
      s3Key: key,
      fileType,
      chunkCount: chunks.length,
      uploadedBy: req.user._id,
      organizationId: req.user.organizationId,
    });

    // Step 8: Extract skills and update employee profile (async, non-blocking)
    extractSkills(text).then((skills) => {
      if (skills.length > 0) {
        updateEmployeeSkills(
          req.user._id,
          req.user.organizationId,
          skills,
          originalname
        ).catch((err) => console.error('Skill update error:', err.message));
      }
    }).catch((err) => console.error('Skill extraction error:', err.message));

    res.status(201).json({
      message: 'Document uploaded and processed successfully',
      document,
      stats: {
        textLength: text.length,
        chunks: chunks.length,
        vectorsStored: vectors.length,
      },
    });
  } catch (error) {
    console.error('Document upload error:', error.message, error.stack);
    res.status(500).json({
      error: `Document processing failed: ${error.message}`,
    });
  }
};

/**
 * GET /api/documents
 * List all documents for the user's organization
 */
const getDocuments = async (req, res, next) => {
  try {
    const documents = await Document.find({ organizationId: req.user.organizationId })
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ documents, count: documents.length });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/documents/:id
 * Delete a document from S3, Pinecone, and MongoDB
 */
const deleteDocument = async (req, res, next) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    });

    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Delete from S3
    await deleteFile(document.s3Key);

    // Delete vectors from Pinecone
    const vectorIds = Array.from({ length: document.chunkCount }, (_, i) => `${document.s3Key}_chunk_${i}`);
    const namespace = req.user.organizationId.toString();
    await deleteVectors(vectorIds, namespace);

    // Delete from MongoDB
    await Document.findByIdAndDelete(document._id);

    res.json({ message: 'Document deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { upload, uploadDocument, getDocuments, deleteDocument };
