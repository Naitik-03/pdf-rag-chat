# PDF RAG Chatbot (Document-Wise Q&A)

A full-stack RAG (Retrieval-Augmented Generation) chatbot where users upload PDFs and ask questions **strictly scoped to one selected document at a time**.

- **Backend:** Node.js, Express, Sequelize, MySQL (`mysql2`), Multer, `pdf-parse`, Google Gemini API (`gemini-embedding-001` + `gemini-3.8-flash` / `gemini-2.5-flash` fallback)
- **Frontend:** React 18, Vite, TailwindCSS (light-to-dark grey palette), Axios, React Router

---

## Folder Structure

```
RAG/
├── docs/          # Project rules, agent roles, and workflow
├── server/        # Express + Sequelize + MySQL + Gemini backend
├── client/        # React + Vite + TailwindCSS frontend
├── .env.example   # Backend environment template
├── .gitignore
├── package.json   # Root helper scripts
└── README.md
```

---

## Prerequisites

- **Node.js** v18+
- **MySQL** running locally (or accessible over TCP)
- **Gemini API Key** from Google AI Studio

---

## Setup Instructions

### 1. Create the MySQL Database

```sql
CREATE DATABASE rag_db;
```

### 2. Configure Environment Variables

Copy `.env.example` to `server/.env` and fill in your MySQL credentials and Gemini API key:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=rag_db
DB_USER=root
DB_PASSWORD=your_mysql_password
GEMINI_API_KEY=your_gemini_api_key_here
UPLOAD_DIR=./uploads
MAX_FILE_SIZE_MB=50
CHUNK_SIZE=1000
CHUNK_OVERLAP=200
```

Optionally copy `client/.env.example` to `client/.env` (or rely on the Vite dev proxy in `client/vite.config.js`).

### 3. Install Dependencies

From the project root:

```bash
npm run install:all
```

Or individually:

```bash
cd server && npm install
cd ../client && npm install
```

### 4. Run Backend & Frontend

Open two terminals:

```bash
# Terminal 1 — Backend (http://localhost:5000)
npm run dev:server

# Terminal 2 — Frontend (http://localhost:5173)
npm run dev:client
```

Sequelize automatically syncs `documents`, `chunks`, `chat_sessions`, and `chat_messages` tables on server startup.

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Server health check |
| `POST` | `/api/pdf/upload` | Upload PDF (`multipart/form-data`, field `file`) |
| `GET` | `/api/pdf/list` | List all uploaded documents |
| `GET` | `/api/pdf/:id` | Get document details + chunk count |
| `GET` | `/api/pdf/:id/status` | Poll processing status (`processing` / `ready` / `error`) |
| `DELETE` | `/api/pdf/:id` | Delete document, PDF file, chunks, and chat history |
| `POST` | `/api/chat/:documentId/ask` | Ask a question scoped strictly to `:documentId` |
| `GET` | `/api/chat/:documentId/history` | Get chat history for `:documentId` |
| `DELETE` | `/api/chat/:documentId/history` | Clear chat history for `:documentId` |
