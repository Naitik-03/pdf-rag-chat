const Document        = require('../models/Document');
const ChatSession     = require('../models/ChatSession');
const ChatMessage     = require('../models/ChatMessage');
const { askQuestion } = require('../services/ragService');

const ask = async (req, res) => {
  try {
    const { documentId } = req.params;
    const { question }   = req.body;

    if (!question || typeof question !== 'string' || question.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: '"question" field is required and must be a non-empty string.',
      });
    }

    const doc = await Document.findByPk(documentId, {
      attributes: ['id', 'fileName', 'status'],
    });

    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }

    if (doc.status === 'processing') {
      return res.status(409).json({
        success: false,
        message: 'Document is still being processed. Please wait until status is "ready".',
        code:    'DOCUMENT_PROCESSING',
      });
    }

    if (doc.status === 'error') {
      return res.status(422).json({
        success: false,
        message: 'Document processing failed. Please re-upload the PDF.',
        code:    'DOCUMENT_ERROR',
      });
    }

    let session = await ChatSession.findOne({ where: { documentId } });
    if (!session) {
      session = await ChatSession.create({ documentId });
    }

    const historyRows = await ChatMessage.findAll({
      where:      { sessionId: session.id },
      order:      [['createdAt', 'ASC']],
      limit:      20,
      attributes: ['role', 'content'],
    });

    const chatHistory = historyRows.map((m) => ({
      role:    m.role,
      content: m.content,
    }));

    const { answer, sources } = await askQuestion(
      parseInt(documentId, 10),
      question.trim(),
      chatHistory
    );

    await ChatMessage.bulkCreate([
      { sessionId: session.id, role: 'user',      content: question.trim() },
      { sessionId: session.id, role: 'assistant', content: answer },
    ]);

    return res.json({
      success: true,
      data: {
        answer,
        sources,
        sessionId: session.id,
      },
      meta: {
        documentId:   parseInt(documentId, 10),
        documentName: doc.fileName,
        timestamp:    new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error(`[chatController.ask] ${err.message}`);
    return res.status(500).json({
      success: false,
      message: err.message,
      code:    'ASK_ERROR',
    });
  }
};

const getHistory = async (req, res) => {
  try {
    const { documentId } = req.params;

    const session = await ChatSession.findOne({ where: { documentId } });

    if (!session) {
      return res.json({ success: true, data: [], meta: { total: 0 } });
    }

    const messages = await ChatMessage.findAll({
      where:      { sessionId: session.id },
      order:      [['createdAt', 'ASC']],
      attributes: ['id', 'role', 'content', 'createdAt'],
    });

    return res.json({
      success: true,
      data:    messages,
      meta: {
        total:      messages.length,
        sessionId:  session.id,
        documentId: parseInt(documentId, 10),
      },
    });
  } catch (err) {
    console.error(`[chatController.getHistory] ${err.message}`);
    return res.status(500).json({ success: false, message: err.message, code: 'HISTORY_ERROR' });
  }
};

const clearHistory = async (req, res) => {
  try {
    const { documentId } = req.params;

    const session = await ChatSession.findOne({ where: { documentId } });

    if (!session) {
      return res.json({ success: true, message: 'No chat history to clear.' });
    }

    const deleted = await ChatMessage.destroy({ where: { sessionId: session.id } });

    return res.json({
      success: true,
      message: `Cleared ${deleted} message(s).`,
      meta:    { documentId: parseInt(documentId, 10), sessionId: session.id },
    });
  } catch (err) {
    console.error(`[chatController.clearHistory] ${err.message}`);
    return res.status(500).json({ success: false, message: err.message, code: 'CLEAR_ERROR' });
  }
};

module.exports = { ask, getHistory, clearHistory };
