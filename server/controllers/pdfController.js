const fs = require('fs');

const Document       = require('../models/Document');
const Chunk          = require('../models/Chunk');
const { processPdf } = require('../services/embeddingService');

const uploadPdf = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded. Send a PDF as "file" field.' });
    }

    const doc = await Document.create({
      fileName: req.file.originalname,
      fileSize: req.file.size,
      filePath: req.file.path,
      status:   'processing',
    });

    // Process embeddings in background so the upload response returns immediately
    processPdf(doc.id, req.file.path).catch((err) => {
      console.error(`[uploadPdf] Background processing failed for doc ${doc.id}: ${err.message}`);
    });

    return res.status(201).json({
      success: true,
      message: 'PDF uploaded. Processing started in background.',
      data: {
        documentId: doc.id,
        fileName:   doc.fileName,
        fileSize:   doc.fileSize,
        status:     doc.status,
      },
    });
  } catch (err) {
    console.error(`[pdfController.uploadPdf] ${err.message}`);

    if (err.message.includes('Only PDF') || err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ success: false, message: err.message });
    }

    return res.status(500).json({ success: false, message: err.message, code: 'UPLOAD_ERROR' });
  }
};

const listPdfs = async (req, res) => {
  try {
    const documents = await Document.findAll({
      attributes: ['id', 'fileName', 'fileSize', 'pageCount', 'status', 'errorMessage', 'createdAt'],
      order:      [['createdAt', 'DESC']],
    });

    return res.json({
      success: true,
      data:    documents,
      meta:    { total: documents.length },
    });
  } catch (err) {
    console.error(`[pdfController.listPdfs] ${err.message}`);
    return res.status(500).json({ success: false, message: err.message, code: 'LIST_ERROR' });
  }
};

const getPdf = async (req, res) => {
  try {
    const doc = await Document.findByPk(req.params.id, {
      attributes: ['id', 'fileName', 'fileSize', 'pageCount', 'status', 'errorMessage', 'createdAt'],
    });

    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    const chunkCount = await Chunk.count({ where: { documentId: doc.id } });

    return res.json({
      success: true,
      data:    { ...doc.toJSON(), chunkCount },
    });
  } catch (err) {
    console.error(`[pdfController.getPdf] ${err.message}`);
    return res.status(500).json({ success: false, message: err.message, code: 'GET_ERROR' });
  }
};

const getPdfStatus = async (req, res) => {
  try {
    const doc = await Document.findByPk(req.params.id, {
      attributes: ['id', 'status', 'pageCount', 'errorMessage'],
    });

    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    const chunkCount = await Chunk.count({ where: { documentId: doc.id } });

    return res.json({
      success: true,
      data: {
        id:           doc.id,
        status:       doc.status,
        pageCount:    doc.pageCount,
        chunkCount,
        errorMessage: doc.errorMessage || null,
      },
    });
  } catch (err) {
    console.error(`[pdfController.getPdfStatus] ${err.message}`);
    return res.status(500).json({ success: false, message: err.message });
  }
};

const deletePdf = async (req, res) => {
  try {
    const doc = await Document.findByPk(req.params.id);

    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    if (doc.filePath && fs.existsSync(doc.filePath)) {
      fs.unlinkSync(doc.filePath);
      console.log(`[pdfController.deletePdf] Deleted file: ${doc.filePath}`);
    }

    await doc.destroy();

    return res.json({
      success: true,
      message: `Document "${doc.fileName}" deleted successfully`,
    });
  } catch (err) {
    console.error(`[pdfController.deletePdf] ${err.message}`);
    return res.status(500).json({ success: false, message: err.message, code: 'DELETE_ERROR' });
  }
};

module.exports = { uploadPdf, listPdfs, getPdf, getPdfStatus, deletePdf };
