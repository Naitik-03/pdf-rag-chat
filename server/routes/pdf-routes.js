const express = require('express');
const router  = express.Router();
const upload  = require('../middleware/uploadMiddleware');

const {
  uploadPdf,
  listPdfs,
  getPdf,
  getPdfStatus,
  deletePdf,
} = require('../controllers/pdfController');

router.post(  '/upload',       upload.single('file'), uploadPdf);
router.get(   '/list',                                listPdfs);
router.get(   '/:id',                                 getPdf);
router.get(   '/:id/status',                          getPdfStatus);
router.delete('/:id',                                 deletePdf);

module.exports = router;
