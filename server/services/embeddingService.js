const fs       = require('fs');
const pdfParse = require('pdf-parse');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const Document  = require('../models/Document');
const Chunk     = require('../models/Chunk');
const chunkText = require('../utils/chunkText');

const genAI          = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const embeddingModel = genAI.getGenerativeModel({ model: 'gemini-embedding-001' });

async function generateEmbedding(text) {
  const result = await embeddingModel.embedContent(text);
  return result.embedding.values;
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function processPdf(documentId, filePath) {
  try {
    console.log(`[EmbeddingService] Starting PDF processing → documentId=${documentId}`);

    const buffer  = fs.readFileSync(filePath);
    const pdfData = await pdfParse(buffer);

    const fullText  = pdfData.text;
    const pageCount = pdfData.numpages;

    if (!fullText || fullText.trim().length === 0) {
      await Document.update(
        { status: 'error', errorMessage: 'PDF appears to have no extractable text.' },
        { where: { id: documentId } }
      );
      return { chunkCount: 0, pageCount };
    }

    console.log(`[EmbeddingService] Parsed ${pageCount} pages, ${fullText.length} chars`);

    const chunkSize    = parseInt(process.env.CHUNK_SIZE    || '1000', 10);
    const chunkOverlap = parseInt(process.env.CHUNK_OVERLAP || '200',  10);
    const chunks       = chunkText(fullText, chunkSize, chunkOverlap);

    console.log(`[EmbeddingService] Created ${chunks.length} chunks`);

    await Chunk.destroy({ where: { documentId } });

    for (let i = 0; i < chunks.length; i++) {
      const { text, chunkIndex } = chunks[i];
      const embedding = await generateEmbedding(text);

      await Chunk.create({
        documentId,
        chunkIndex,
        text,
        embedding:  JSON.stringify(embedding),
        pageNumber: null,
      });

      if ((i + 1) % 10 === 0 || i === chunks.length - 1) {
        console.log(`[EmbeddingService] Embedded ${i + 1}/${chunks.length} chunks`);
      }

      // Pace requests to avoid Gemini free-tier rate limits
      if (i < chunks.length - 1) await delay(200);
    }

    await Document.update(
      { status: 'ready', pageCount, errorMessage: null },
      { where: { id: documentId } }
    );

    console.log(`[EmbeddingService] ✅ Done — documentId=${documentId}, chunks=${chunks.length}`);
    return { chunkCount: chunks.length, pageCount };
  } catch (err) {
    console.error(`[EmbeddingService] ❌ Error processing documentId=${documentId}: ${err.message}`);

    await Document.update(
      { status: 'error', errorMessage: err.message },
      { where: { id: documentId } }
    ).catch(() => {});

    throw err;
  }
}

module.exports = { processPdf, generateEmbedding };
