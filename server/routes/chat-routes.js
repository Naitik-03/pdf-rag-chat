const express = require('express');
const router  = express.Router();

const { ask, getHistory, clearHistory } = require('../controllers/chatController');

router.post(  '/:documentId/ask',     ask);
router.get(   '/:documentId/history', getHistory);
router.delete('/:documentId/history', clearHistory);

module.exports = router;
