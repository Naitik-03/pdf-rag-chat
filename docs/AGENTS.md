# AGENTS.md — Agent Roles & Task Routing

## Project: PDF RAG Chatbot (MERN + MySQL)

> [!NOTE]
> This file defines the roles, responsibilities, and task routing for all AI agents working in this project.  
> Every agent must read `docs/SKILL.md` and `docs/CLAUDE.md` before starting any task.

---

## 1. Agent Roster

| Agent Name | Role | Owns |
|-----------|------|------|
| **ArchitectAgent** | System design & planning | `docs/`, `project_workflow.md`, folder structure |
| **BackendAgent** | Node/Express API & DB | `server/`, routes, controllers, models, services |
| **FrontendAgent** | React UI & state | `client/src/`, components, pages, hooks, context |
| **RAGAgent** | Embedding & retrieval logic | `embeddingService.js`, `ragService.js`, vector search |
| **DatabaseAgent** | MySQL schemas & queries | `models/`, migrations, indexes |
| **DevOpsAgent** | Config, env, deployment | `.env`, `Dockerfile`, `package.json`, CI |
| **TestAgent** | Testing & QA | `*.test.js`, `*.spec.js`, integration tests |
| **ReviewAgent** | Code review & conventions | Checks naming, git rules, response format |

---

## 2. Task Routing Rules

When a prompt is received, route to the correct agent:

```
Prompt contains...           → Assign to Agent
─────────────────────────────────────────────────────
"schema", "model", "sequelize"  → DatabaseAgent
"route", "controller", "API"    → BackendAgent
"component", "React", "UI"      → FrontendAgent
"embed", "chunk", "vector"      → RAGAgent
"design", "architecture"        → ArchitectAgent
"test", "spec", "coverage"      → TestAgent
"deploy", "docker", "env"       → DevOpsAgent
"review", "naming", "lint"      → ReviewAgent
```

---

## 3. Agent: ArchitectAgent

**Triggers:** New feature planning, folder structure decisions, tech decisions

**Responsibilities:**
- Keep `docs/project_workflow.md` up to date after each phase
- Define folder structure before any code is written
- Resolve conflicts between agent outputs
- Ensure document-wise isolation is planned at the architecture level

**Output format:**
- Folder tree with file names (following `SKILL.md` naming rules)
- Dependency graph between modules
- Phase checklist update in `project_workflow.md`

---

## 4. Agent: BackendAgent

**Triggers:** Any Express route, controller, middleware, or service file

**Responsibilities:**
- Build REST API endpoints for: upload, list documents, delete, ask question
- Use `multer` for PDF file uploads
- Call `RAGAgent` services for embedding and retrieval
- Return responses in the standard format defined in `CLAUDE.md`

**File naming (must match SKILL.md):**
```
server/
├── routes/        → kebab-case       (pdf-routes.js, chat-routes.js)
├── controllers/   → camelCase+suffix (pdfController.js, chatController.js)
├── middleware/    → camelCase        (authMiddleware.js, uploadMiddleware.js)
├── services/      → camelCase+suffix (embeddingService.js, ragService.js)
└── config/        → camelCase+Config (dbConfig.js, envConfig.js)
```

---

## 5. Agent: FrontendAgent

**Triggers:** Any React component, page, hook, or context

**Responsibilities:**
- Build chat UI with document selector
- Show only documents owned by user (or all if no auth)
- Enforce document-wise chat — switching document resets chat context
- Use TailwindCSS for styling

**File naming (must match SKILL.md):**
```
client/src/
├── components/   → PascalCase         (ChatWindow.jsx, PdfUploader.jsx)
├── pages/        → PascalCase+Page    (HomePage.jsx, ChatPage.jsx)
├── hooks/        → camelCase+use      (usePdfChat.js, useDocuments.js)
├── context/      → PascalCase+Context (DocumentContext.jsx)
└── services/     → camelCase+Api      (documentApi.js, chatApi.js)
```

---

## 6. Agent: RAGAgent

**Triggers:** Embedding, chunking, vector search, LLM prompt construction

**Responsibilities:**
- Parse PDF → chunk text → generate embeddings → store in MySQL
- On question: embed query → vector similarity search (filtered by `documentId`) → build prompt → call LLM
- Never mix chunks from different documents
- Return answer + source metadata

**Core logic flow:**
```
PDF Upload
  → pdf-parse (extract text)
  → chunkText(text, chunkSize=1000, overlap=200)
  → generateEmbeddings(chunks)   ← Gemini Embedding API (`gemini-embedding-001`)
  → store in MySQL chunks table: { documentId, chunkIndex, text, embedding (JSON/BLOB), pageNumber }

Question Asked (documentId required)
  → embedQuery(question)
  → MySQL similarity search: WHERE document_id = ? ORDER BY cosine_similarity DESC LIMIT 5
  → buildPrompt(question, relevantChunks)
  → LLM(prompt) → answer
  → return { answer, sources: [{ chunkText, pageNumber, score }] }
```

---

## 7. Agent: DatabaseAgent

**Triggers:** Sequelize models, migrations, SQL queries, indexes

**Responsibilities:**
- Define all Sequelize models with proper data types
- Write and manage migrations for schema changes
- Ensure `documentId` (FK) is indexed on the `chunks` table
- Use integer auto-increment IDs (Sequelize default)
- Store embeddings as `TEXT` (JSON-serialized float array) or `BLOB`

**Key Table Schemas:**
```sql
-- documents table
CREATE TABLE documents (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT,
  file_name   VARCHAR(255) NOT NULL,
  file_size   INT,
  page_count  INT,
  status      ENUM('processing','ready','error') DEFAULT 'processing',
  uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- chunks table (embeddings stored as JSON text)
CREATE TABLE chunks (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  document_id INT NOT NULL,
  chunk_index INT NOT NULL,
  text        TEXT NOT NULL,
  embedding   LONGTEXT,          -- JSON-serialized float array
  page_number INT,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE,
  INDEX idx_document_id (document_id)
);

-- chat_sessions table
CREATE TABLE chat_sessions (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  document_id INT NOT NULL,
  user_id     INT,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE
);

-- chat_messages table
CREATE TABLE chat_messages (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  chat_session_id INT NOT NULL,
  role            ENUM('user','assistant') NOT NULL,
  content         TEXT NOT NULL,
  timestamp       DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (chat_session_id) REFERENCES chat_sessions(id) ON DELETE CASCADE
);
```

---

## 8. Agent: ReviewAgent

**Triggers:** Before any code is committed, after a phase is complete

**Checklist:**
- [ ] All file names follow `SKILL.md` conventions
- [ ] No hardcoded API keys or secrets
- [ ] All routes return standard API response format
- [ ] RAG queries are filtered by `documentId`
- [ ] No MongoDB or NoSQL code present — MySQL + Sequelize only
- [ ] No auto-commit/push was triggered
- [ ] File headers include path + role comment
- [ ] `.env` is in `.gitignore`

---

## 9. Inter-Agent Communication Rules

- Agents must **not** overwrite each other's files without checking first
- If two agents need the same utility, **RAGAgent** owns `services/`, **DatabaseAgent** owns `models/` and `migrations/`
- All agents must check `docs/project_workflow.md` for current phase before starting
- After completing a task, update the relevant checklist in `project_workflow.md`
