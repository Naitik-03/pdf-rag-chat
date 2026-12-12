# project_workflow.md — RAG Project Roadmap & Phases

## Project: PDF RAG Chatbot
**Stack:** MySQL · Express · React · Node.js (MERN + MySQL)  
**Goal:** Upload PDFs → Ask questions → Get **document-wise AI answers**

> [!NOTE]
> Read `docs/SKILL.md` for naming rules and git policies.  
> Read `docs/AGENTS.md` to understand which agent handles each task.  
> Read `docs/CLAUDE.md` for AI behavior and response standards.

---

## 🏗️ Project Architecture Overview

```
c:\Git Projects\RAG\
├── docs/                        ← Project documentation (YOU ARE HERE)
│   ├── SKILL.md
│   ├── CLAUDE.md
│   ├── AGENTS.md
│   └── project_workflow.md
├── server/                      ← Node.js + Express backend
│   ├── config/
│   │   ├── dbConfig.js
│   │   └── envConfig.js
│   ├── models/
│   │   ├── Document.js          ← Sequelize model
│   │   ├── Chunk.js             ← Sequelize model
│   │   └── ChatSession.js       ← Sequelize model
│   ├── migrations/              ← Sequelize migrations
│   │   ├── 001-create-documents.js
│   │   ├── 002-create-chunks.js
│   │   └── 003-create-chat-sessions.js
│   ├── routes/
│   │   ├── pdf-routes.js
│   │   └── chat-routes.js
│   ├── controllers/
│   │   ├── pdfController.js
│   │   └── chatController.js
│   ├── middleware/
│   │   └── uploadMiddleware.js
│   ├── services/
│   │   ├── embeddingService.js
│   │   └── ragService.js
│   ├── uploads/                 ← PDF files stored here (gitignored)
│   └── server.js
├── client/                      ← React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatWindow.jsx
│   │   │   ├── MessageBubble.jsx
│   │   │   ├── PdfUploader.jsx
│   │   │   ├── DocumentList.jsx
│   │   │   └── SourceCitation.jsx
│   │   ├── pages/
│   │   │   ├── HomePage.jsx
│   │   │   └── ChatPage.jsx
│   │   ├── hooks/
│   │   │   ├── usePdfChat.js
│   │   │   └── useDocuments.js
│   │   ├── context/
│   │   │   └── DocumentContext.jsx
│   │   ├── services/
│   │   │   ├── documentApi.js
│   │   │   └── chatApi.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
├── .env.example
├── .gitignore
├── package.json                 ← Root (optional monorepo)
└── README.md
```

---

## 📋 Development Phases

### ✅ Phase 0 — Project Setup & Documentation
**Status:** `COMPLETE`  
**Agent:** ArchitectAgent

- [x] Create `docs/` folder with all 4 documentation files
- [x] Define naming conventions in `SKILL.md`
- [x] Define AI behavior rules in `CLAUDE.md`
- [x] Define agent roles in `AGENTS.md`
- [x] Define project workflow in `project_workflow.md`
- [ ] Initialize `git` repo (`git init` — manual, not auto)
- [ ] Create `.gitignore`
- [ ] Create root `package.json`

---

### ✅ Phase 1 — Backend Foundation
**Status:** `COMPLETE`  
**Agent:** BackendAgent + DatabaseAgent

**Goal:** Working Express server connected to MySQL

#### Tasks:
- [ ] `server/server.js` — Express app setup with CORS, JSON parser
- [ ] `server/config/dbConfig.js` — Sequelize + MySQL connection
- [ ] `server/config/envConfig.js` — Environment variable validation
- [ ] `server/models/Document.js` — Sequelize Document model
- [ ] `server/models/Chunk.js` — Sequelize Chunk + embedding model
- [ ] `server/models/ChatSession.js` — Sequelize ChatSession model
- [ ] `server/models/ChatMessage.js` — Sequelize ChatMessage model
- [ ] `server/migrations/` — Sequelize migration files for all tables
- [ ] `.env.example` — Template with all required variables (DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD)
- [ ] `.gitignore` — Ignore `node_modules`, `.env`, `uploads/`
- [ ] `server/package.json` — Express, sequelize, mysql2, multer, cors, dotenv

**Verification:**
```bash
cd server && npm install && npm run dev
# MySQL connected via Sequelize → ✅
# GET http://localhost:5000/health → { status: "ok" }
```

---

### ✅ Phase 2 — PDF Upload & Processing
**Status:** `COMPLETE`  
**Agent:** BackendAgent + RAGAgent

**Goal:** Upload a PDF, parse it, chunk it, embed it, store in MySQL

#### Tasks:
- [ ] `server/middleware/uploadMiddleware.js` — multer config (PDF only, 50MB max)
- [ ] `server/routes/pdf-routes.js` — POST `/api/pdf/upload`, GET `/api/pdf/list`, DELETE `/api/pdf/:id`
- [ ] `server/controllers/pdfController.js` — Upload handler, list, delete
- [ ] `server/services/embeddingService.js` — Parse PDF → chunk → embed → save chunks to MySQL
- [ ] Chunking logic: `chunkSize=1000`, `overlap=200`, track `pageNumber`
- [ ] Store each chunk in MySQL: `{ document_id, chunk_index, text, embedding (JSON), page_number }`

**Verification:**
```bash
# POST http://localhost:5000/api/pdf/upload (multipart/form-data, file=test.pdf)
# → { success: true, data: { documentId, fileName, pageCount, chunkCount } }
# GET http://localhost:5000/api/pdf/list
# → { success: true, data: [{ id, fileName, pageCount, uploadedAt }] }
```

---

### ✅ Phase 3 — RAG Question & Answer
**Status:** `COMPLETE`  
**Agent:** RAGAgent + BackendAgent

**Goal:** Ask a question about a specific document → get AI answer with sources

#### Tasks:
- [ ] `server/routes/chat-routes.js` — POST `/api/chat/:documentId/ask`
- [ ] `server/controllers/chatController.js` — Question handler
- [ ] `server/services/ragService.js` — Embed query → vector search → LLM call
- [ ] MySQL cosine similarity search on `chunks.embedding` (via raw SQL or helper)
- [ ] Enforce `document_id` filter on every similarity search (**document-wise isolation**)
- [ ] Build LLM prompt with only relevant chunks
- [ ] Return answer + source citations

**Key rule — document-wise filter:**
```js
// ALWAYS filter by document_id — never search all chunks
const chunks = await sequelize.query(`
  SELECT id, text, page_number,
    cosine_similarity(embedding, :queryEmbedding) AS score
  FROM chunks
  WHERE document_id = :documentId
  ORDER BY score DESC
  LIMIT 5
`, {
  replacements: { queryEmbedding: JSON.stringify(queryEmbedding), documentId },
  type: QueryTypes.SELECT
});
// ↑ document_id filter is REQUIRED — never omit it
```

**Verification:**
```bash
# POST http://localhost:5000/api/chat/{documentId}/ask
# Body: { "question": "What is this document about?" }
# → { success: true, data: { answer, sources: [{ text, pageNumber, score }] } }
```

---

### ✅ Phase 4 — React Frontend
**Status:** `COMPLETE`  
**Agent:** FrontendAgent

**Goal:** Working UI to upload PDFs and chat document-wise

#### Tasks:
- [x] `client/` — Initialized React + Vite project (`package.json`, `vite.config.js`)
- [x] Installed config for TailwindCSS, axios, react-router-dom
- [x] `client/src/pages/HomePage.jsx` — Upload PDF + document list
- [x] `client/src/pages/ChatPage.jsx` — Chat interface for selected document
- [x] `client/src/components/PdfUploader.jsx` — Drag & drop upload with progress
- [x] `client/src/components/DocumentList.jsx` — List of uploaded PDFs with select/delete
- [x] `client/src/components/DocumentCard.jsx` — Document row with status badge, Chat & Delete
- [x] `client/src/components/ChatWindow.jsx` — Chat messages display
- [x] `client/src/components/MessageBubble.jsx` — User/AI message styling
- [x] `client/src/components/SourceCitation.jsx` — Show source page number & match score
- [x] `client/src/hooks/useDocuments.js` — Fetch, upload, delete, poll status
- [x] `client/src/hooks/usePdfChat.js` — Send question, receive answer
- [x] `client/src/services/documentApi.js` — Axios calls for document APIs
- [x] `client/src/services/chatApi.js` — Axios calls for chat API
- [x] `client/src/context/DocumentContext.jsx` — Selected document state

**UI Flow:**
```
HomePage
  → Upload PDF (drag/drop or click)
  → See list of documents
  → Click document → go to ChatPage

ChatPage (documentId in URL)
  → Shows document name at top
  → Chat input at bottom
  → Messages + source citations
  → Back button → HomePage
  → Switching doc = fresh chat
```

**Verification:**
- Upload a PDF → appears in list ✅
- Click document → chat page opens ✅
- Ask question → AI answers from that PDF only ✅
- Source citation shows page number ✅

---

### ✅ Phase 5 — Integration & Polish
**Status:** `COMPLETE`  
**Agent:** BackendAgent + FrontendAgent + ReviewAgent

#### Tasks:
- [x] Connect frontend to backend (`vite.config.js` proxy + `VITE_API_URL`)
- [x] Loading states for upload and chat (progress bar, status polling, spinner)
- [x] Error handling UI (dismissible upload/fetch errors, chat errors, multer 400 status)
- [x] Delete document confirmation modal (`ConfirmModal.jsx`)
- [x] Clear chat history button (`ChatPage.jsx`)
- [x] `README.md` — setup instructions
- [x] ReviewAgent checklist pass (see `AGENTS.md`)

---

### 🔲 Phase 6 — Optional Enhancements
**Status:** `BACKLOG`

| Feature | Description | Priority |
|---------|------------|---------|
| Auth | JWT login so each user sees only their docs | Medium |
| Streaming | Stream LLM response token-by-token | High |
| Multi-doc mode | User can enable cross-document search | Low |
| PDF viewer | Show PDF alongside chat with page highlight | Medium |
| Export chat | Download chat as PDF/MD | Low |
| AWS S3 | Store PDFs in S3 instead of local disk | Medium |

---

## 🛠️ Key Commands Reference

> [!WARNING]
> Run these **manually**. No agent should auto-run git commands.

```bash
# Backend
cd server
npm install
npm run dev        # nodemon server.js

# Frontend
cd client
npm install
npm run dev        # vite dev server

# Git (MANUAL ONLY)
git status
git add <specific-file>
git commit -m "feat(scope): description"
# git push  ← only when you're ready
```

---

## 📌 Current Status

| Phase | Status | Agent | Completed |
|-------|--------|-------|-----------|
| Phase 0 — Docs Setup | ✅ Complete | ArchitectAgent | 2026-11-26 |
| Phase 1 — Backend Foundation | ✅ Complete | BackendAgent | 2026-11-26 |
| Phase 2 — PDF Upload & Processing | ✅ Complete | RAGAgent | 2026-11-26 |
| Phase 3 — RAG Q&A | ✅ Complete | RAGAgent | 2026-11-26 |
| Phase 4 — React Frontend | ✅ Complete | FrontendAgent | 2026-11-26 |
| Phase 5 — Integration & Polish | ✅ Complete | ReviewAgent | 2026-11-26 |
| Phase 6 — Enhancements | 📋 Backlog | All | — |

---

## 🔗 Quick Links

- [SKILL.md](./SKILL.md) — Naming conventions & git rules
- [CLAUDE.md](./CLAUDE.md) — AI behavior & response format
- [AGENTS.md](./AGENTS.md) — Agent roles & task routing
