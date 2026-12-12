# SKILL.md — RAG Project Skill Guide

## Project: PDF RAG Chatbot (MERN + MySQL)

> [!IMPORTANT]
> This project uses **MERN stack** with **MySQL** (not MongoDB).  
> No auto-commit or push to GitHub — all git operations must be **manual and intentional**.

---

## 1. File Naming Conventions

All files in this project must follow strict casing and naming rules:

| File Type | Convention | Example |
|-----------|-----------|---------|
| React Components | PascalCase | `ChatWindow.jsx`, `PdfUploader.jsx` |
| React Pages | PascalCase + `Page` suffix | `HomePage.jsx`, `ChatPage.jsx` |
| React Hooks | camelCase + `use` prefix | `usePdfChat.js`, `useDocuments.js` |
| Node/Express Routes | kebab-case | `pdf-routes.js`, `chat-routes.js` |
| Node/Express Controllers | camelCase + `Controller` suffix | `pdfController.js`, `chatController.js` |
| Node/Express Services | camelCase + `Service` suffix | `embeddingService.js`, `ragService.js` |
| Sequelize Models | PascalCase | `Document.js`, `ChatSession.js` |
| Utility files | camelCase | `chunkText.js`, `formatResponse.js` |
| Config files | camelCase | `dbConfig.js`, `envConfig.js` |
| Test files | Same as source + `.test` | `pdfController.test.js` |
| Environment files | UPPERCASE with `.env` prefix | `.env`, `.env.example` |
| Markdown docs | UPPERCASE | `README.md`, `SKILL.md`, `AGENTS.md` |
| Folders | kebab-case or camelCase | `pdf-uploads/`, `src/`, `controllers/` |

---

## 2. Git Rules — NO Auto-Commit / NO Auto-Push

> [!CAUTION]
> **Never auto-commit or auto-push to GitHub.**  
> All agents and AI tools working in this project must follow these rules strictly.

### Rules:
- ❌ Do NOT run `git add . && git commit` automatically
- ❌ Do NOT run `git push` automatically
- ❌ Do NOT use `--amend` or `--force` without explicit user approval
- ✅ Stage only specific files: `git add <filename>`
- ✅ Write meaningful commit messages when user asks to commit
- ✅ Always confirm with the user before any git operation

### Commit Message Format (when user triggers manually):
```
<type>(<scope>): <short description>

Types: feat | fix | docs | refactor | test | chore
Example: feat(upload): add PDF chunking with LangChain
```

---

## 3. How This Skill File Connects to Other Docs

When any AI agent or tool receives a prompt inside `c:\Git Projects\RAG\`, it **must check all files** in the `docs/` folder before generating any output:

```
docs/
├── SKILL.md          ← Naming rules, git rules, conventions (THIS FILE)
├── CLAUDE.md         ← AI behavior rules, response style, context handling
├── AGENTS.md         ← Agent roles, responsibilities, task routing
└── project_workflow.md ← Full project roadmap, phases, tech stack
```

### Loading Priority:
1. `project_workflow.md` — understand the full project context & current phase
2. `SKILL.md` — apply naming and git conventions
3. `AGENTS.md` — determine which agent/role handles the task
4. `CLAUDE.md` — apply response style and behavior guidelines

---

## 4. Document-Wise Answer Rule

> [!IMPORTANT]
> The RAG system must **only answer from the specific document** the user has selected or uploaded.  
> Cross-document answers are **not allowed** unless the user explicitly enables multi-doc mode.

This applies to:
- Embedding generation (per document)
- Vector search (filtered by `documentId`)
- LLM prompt context (only chunks from that document)
- API responses (always include `sourceDocument` metadata)

---

## 5. Tech Stack Quick Reference

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, TailwindCSS |
| Backend | Node.js, Express.js |
| Database | MySQL + Sequelize |
| Vector Store | pgvector (MySQL via custom table) or Pinecone |
| PDF Parsing | pdf-parse / LangChain PDFLoader |
| Embeddings | Google `gemini-embedding-001` (Gemini Embedding API) |
| LLM | Google `gemini-3.8-flash` (fallback `gemini-2.5-flash`) |
| Auth (optional) | JWT + bcrypt |
| File Storage | Local `uploads/` folder (or AWS S3) |

---

## 6. Environment Variables (Never Commit `.env`)

```env
# .env.example (commit this, NOT .env)
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=rag_db
DB_USER=root
DB_PASSWORD=your_mysql_password
GEMINI_API_KEY=your_gemini_api_key_here
JWT_SECRET=your_jwt_secret
UPLOAD_DIR=./uploads
MAX_FILE_SIZE_MB=50
CHUNK_SIZE=1000
CHUNK_OVERLAP=200
```

> [!CAUTION]
> `.env` must be in `.gitignore`. Always use `.env.example` as template.
