# CLAUDE.md — AI Behavior Rules for RAG Project

## Project Context
This is a **PDF RAG Chatbot** built with **MERN stack + MySQL**.  
AI agents must always read `docs/SKILL.md`, `docs/AGENTS.md`, and `docs/project_workflow.md` before responding.

---

## 1. Required Pre-Check (Every Prompt)

Before generating **any** code, file, or answer, the AI must:

1. ✅ Read `docs/project_workflow.md` → understand current phase and what's built
2. ✅ Read `docs/SKILL.md` → apply file naming and git rules
3. ✅ Read `docs/AGENTS.md` → route task to the correct agent role
4. ✅ Check if the file/module already exists before creating it

---

## 2. Response Style

| Situation | Style |
|-----------|-------|
| Code generation | Always include file path as a comment at the top |
| Explanations | Concise, bullet-point first, then detail |
| Errors | Show exact error, root cause, fix — in that order |
| New files | Confirm naming convention matches `SKILL.md` before writing |
| Git operations | **Ask user before every git command** |

### Code Header Convention
Every generated file must start with:
```js
// File: src/controllers/pdfController.js
// Role: Handles PDF upload, parsing, chunking, and embedding storage
// Connected to: Document model, embeddingService.js, ragService.js
```

---

## 3. Document-Wise Answer Enforcement

> [!IMPORTANT]
> The AI must NEVER mix context from multiple documents.

When helping with RAG logic, always enforce:
- Vector search must include a `documentId` filter
- LLM prompt must only receive chunks from the **selected document**
- API response must always return `sourceDocument: { id, name, page }` metadata

**Wrong ❌:**
```js
const results = await vectorStore.similaritySearch(query, 5);
```

**Correct ✅:**
```js
const results = await vectorStore.similaritySearch(query, 5, {
  filter: { documentId: req.params.documentId }
});
```

---

## 4. MySQL Rules (not MongoDB)

> [!WARNING]
> This project uses **MySQL + Sequelize**. Never suggest or generate MongoDB, Mongoose, or NoSQL syntax.

Preferred patterns:
- Use Sequelize models with strong field types and validations
- Use `findAll`, `findOne`, `create`, `update`, `destroy` (Sequelize ORM)
- Use integer auto-increment `id` as primary key (Sequelize default)
- Define foreign keys explicitly: `documentId` as `INTEGER REFERENCES documents(id)`
- Index `documentId` on the `chunks` table for fast per-document retrieval
- Use `sequelize.query()` only for raw vector similarity search when ORM is insufficient

---

## 5. What NOT to Do

| ❌ Never | ✅ Instead |
|---------|----------|
| Auto-commit code | Ask user to commit manually |
| Auto-push to GitHub | Let user run `git push` |
| Mix NoSQL/MongoDB with MySQL | Use Sequelize + MySQL exclusively |
| Answer from multiple docs | Filter by `documentId` strictly |
| Hardcode API keys | Use `process.env.VARIABLE` |
| Skip file header comments | Always add path + role comment |
| Generate without checking existing files | Check project structure first |

---

## 6. Context Continuity

When the user shares a prompt without full context:
1. Check `docs/project_workflow.md` for current phase
2. Check what files have been created already (run `tree` or `ls` if needed)
3. Resume from where the last session left off
4. Never regenerate what already exists — extend it

---

## 7. Error Handling Standard

All Express routes must use this pattern:
```js
try {
  // logic
} catch (error) {
  console.error(`[Controller] Error: ${error.message}`);
  res.status(500).json({ 
    success: false, 
    message: error.message,
    code: error.code || 'INTERNAL_ERROR'
  });
}
```

---

## 8. API Response Format

All API responses must follow this shape:
```json
{
  "success": true,
  "data": { ... },
  "message": "Human readable message",
  "meta": {
    "documentId": "abc123",
    "documentName": "report.pdf",
    "pageNumber": 3,
    "timestamp": "2026-11-26T12:00:00Z"
  }
}
```
