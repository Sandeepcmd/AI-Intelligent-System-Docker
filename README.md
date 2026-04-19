# AI Organizational Intelligence Platform (Company Brain)

A production-ready MERN + Generative AI SaaS application that helps organizations upload documents, ask questions using AI, summarize meetings, discover employee expertise, and interact through Slack.

## Architecture

```
┌─────────────┐    ┌──────────────┐    ┌──────────────┐
│   React UI  │───▶│  Express API │───▶│ MongoDB Atlas│
│  (Vite/TW)  │    │  (Node.js)   │    └──────────────┘
└─────────────┘    │              │    ┌──────────────┐
                   │   Services:  │───▶│   Pinecone   │
┌─────────────┐    │  - OpenAI    │    │ (Vector DB)  │
│  Slack Bot  │───▶│  - Whisper   │    └──────────────┘
└─────────────┘    │  - S3        │    ┌──────────────┐
                   │  - Pinecone  │───▶│   AWS S3     │
                   └──────────────┘    └──────────────┘
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, TailwindCSS 3, React Router, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas (Mongoose) |
| Vector DB | Pinecone |
| AI | OpenAI GPT-4o, text-embedding-3-small, Whisper |
| Storage | AWS S3 |
| Auth | JWT + bcrypt |
| Integration | Slack Bolt SDK |

## Features

- **Document Knowledge Base (RAG)** — Upload PDF/DOCX/TXT, auto-embed, vector search
- **AI Chat Assistant** — ChatGPT-style interface querying your org's docs
- **Meeting Summarizer** — Upload audio, transcribe with Whisper, summarize with GPT
- **Employee Expertise Finder** — Auto-detect skills, vector-search for experts
- **Slack Integration** — Ask questions directly from Slack
- **Role-Based Access** — Admin / Employee roles with JWT auth

## Quick Start

### Prerequisites

- Node.js 18+
- MongoDB Atlas account
- Pinecone account & index (dimension: 1536, metric: cosine)
- OpenAI API key
- AWS S3 bucket
- (Optional) Slack app

### 1. Clone & Setup Backend

```bash
cd backend
cp .env.example .env
# Fill in all values in .env
npm install
npm run dev
```

### 2. Setup Frontend

```bash
cd frontend
npm install
npm run dev
```

### 3. Open Browser

Navigate to `http://localhost:5173`

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user + organization |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Current user profile |
| GET | /api/auth/users | List org users (admin) |
| POST | /api/documents/upload | Upload & process document |
| GET | /api/documents | List documents |
| DELETE | /api/documents/:id | Delete document |
| POST | /api/chat/query | Ask AI question (RAG) |
| GET | /api/chat/history | Chat history |
| POST | /api/meetings/upload | Upload meeting audio |
| GET | /api/meetings | List meetings |
| POST | /api/expertise/search | Search for experts |
| POST | /api/slack/events | Slack webhook |

## Environment Variables

See `backend/.env.example` for the full list.

## Project Structure

```
backend/
├── config/         # Database connection
├── controllers/    # Route handlers
├── middleware/      # Auth, error handling
├── models/         # Mongoose schemas
├── routes/         # Express routes
├── services/       # OpenAI, Pinecone, S3, Whisper, Slack
└── utils/          # Text extraction, splitting

frontend/
├── src/
│   ├── api/        # Axios client
│   ├── components/ # Reusable UI components
│   ├── contexts/   # Auth context
│   └── pages/      # All application pages
```

## License

MIT
