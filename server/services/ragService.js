const { GoogleGenerativeAI } = require('@google/generative-ai');
const Chunk                  = require('../models/Chunk');
const { generateEmbedding }  = require('./embeddingService');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const CHAT_MODELS = [
  process.env.GEMINI_CHAT_MODEL || 'gemini-3.8-flash',
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
].filter((v, i, arr) => Boolean(v) && arr.indexOf(v) === i);

const TOP_K               = 5;
const MAX_DISPLAY_SOURCES = 3;
const MIN_SIMILARITY      = 0.52;

const NOT_LISTED_MESSAGE =
  'This topic is not listed in the given document. Please ask a question related to the uploaded PDF.';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Fall back across models when the primary model hits transient 503/429/404 responses
async function generateWithFallback(prompt) {
  let lastError;

  for (let round = 1; round <= 2; round++) {
    for (const modelName of CHAT_MODELS) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const res   = await model.generateContent(prompt);
        console.log(`[RAGService] Answered using model=${modelName}`);
        return res;
      } catch (err) {
        lastError = err;
        const isRetryable = err.status === 503 || err.status === 429 || err.status === 404;
        if (!isRetryable) throw err;
        console.warn(`[RAGService] ${modelName} returned ${err.status}, trying fallback...`);
      }
    }
    if (round === 1) await delay(1500);
  }

  throw lastError;
}

function cosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length) return 0;

  let dot  = 0;
  let magA = 0;
  let magB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dot  += vecA[i] * vecB[i];
    magA += vecA[i] * vecA[i];
    magB += vecB[i] * vecB[i];
  }

  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  return denom === 0 ? 0 : dot / denom;
}

function formatSnippet(text, maxLen = 240) {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLen) return cleaned;
  const sliced    = cleaned.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced) + '…';
}

function buildPrompt(question, relevantChunks, chatHistory = []) {
  const context = relevantChunks
    .map((c, i) => `[Context ${i + 1}]:\n${c.text}`)
    .join('\n\n---\n\n');

  const historyText = chatHistory
    .slice(-6)
    .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
    .join('\n');

  return `You are a helpful AI document assistant. Answer the user's question strictly based on the provided Document Context.

RULES:
1. Answer ONLY using facts explicitly present in the Document Context below. Do NOT use outside knowledge or guess.
2. If the question is unrelated to the Document Context, or the requested topic/information is not listed in the Document Context, reply EXACTLY with:
   [NOT_FOUND] ${NOT_LISTED_MESSAGE}
3. When the information IS present in the Document Context, provide a clear, proper, well-structured answer (using short paragraphs or bullet points where appropriate) that directly answers the question.
4. If the question is a follow-up, use the Conversation History together with the Document Context.

${historyText ? `Conversation History:\n${historyText}\n\n` : ''}Document Context:
${context}

User Question: ${question}

Answer:`;
}

async function askQuestion(documentId, question, chatHistory = []) {
  console.log(`[RAGService] Question for documentId=${documentId}: "${question}"`);

  const queryEmbedding = await generateEmbedding(question);

  // Document-wise isolation: always scope chunk lookup to documentId
  const rows = await Chunk.findAll({
    where:      { documentId },
    order:      [['chunkIndex', 'ASC']],
    attributes: ['id', 'text', 'pageNumber', 'embedding'],
    raw:        true,
  });

  if (rows.length === 0) {
    return {
      answer:  "This document hasn't been processed yet or contains no text. Please wait for processing to complete.",
      sources: [],
    };
  }

  const scored = rows
    .map((row) => {
      let embeddingVec = [];
      try {
        embeddingVec = JSON.parse(row.embedding || '[]');
      } catch {
        embeddingVec = [];
      }

      return {
        id:         row.id,
        text:       row.text,
        pageNumber: row.pageNumber,
        score:      cosineSimilarity(queryEmbedding, embeddingVec),
      };
    })
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score);

  const topChunks    = scored.slice(0, TOP_K);
  const minThreshold = chatHistory.length === 0 ? MIN_SIMILARITY : 0.45;

  if (topChunks.length === 0 || topChunks[0].score < minThreshold) {
    console.log(`[RAGService] Off-topic / low relevance (topScore=${topChunks[0]?.score?.toFixed(4) || 0})`);
    return {
      answer:   NOT_LISTED_MESSAGE,
      sources:  [],
      notFound: true,
    };
  }

  console.log(`[RAGService] Top chunk scores: ${topChunks.map((c) => c.score.toFixed(4)).join(', ')}`);

  const prompt       = buildPrompt(question, topChunks, chatHistory);
  const geminiResult = await generateWithFallback(prompt);
  const rawAnswer    = geminiResult.response.text().trim();

  const isNotFound =
    rawAnswer.startsWith('[NOT_FOUND]') ||
    rawAnswer.toLowerCase().includes('not listed in the given document');

  if (isNotFound) {
    const cleanAnswer = rawAnswer.replace(/^\[NOT_FOUND\]\s*/i, '').trim() || NOT_LISTED_MESSAGE;
    console.log(`[RAGService] Topic not listed in documentId=${documentId}`);
    return {
      answer:   cleanAnswer,
      sources:  [],
      notFound: true,
    };
  }

  console.log(`[RAGService] ✅ Answer generated for documentId=${documentId}`);

  const sourceCutoff    = Math.max(MIN_SIMILARITY, topChunks[0].score - 0.08);
  const relevantSources = topChunks
    .filter((c) => c.score >= sourceCutoff)
    .slice(0, MAX_DISPLAY_SOURCES);

  return {
    answer:   rawAnswer,
    notFound: false,
    sources:  relevantSources.map((c) => ({
      text:       formatSnippet(c.text),
      pageNumber: c.pageNumber,
      score:      parseFloat(c.score.toFixed(4)),
    })),
  };
}

module.exports = { askQuestion };
