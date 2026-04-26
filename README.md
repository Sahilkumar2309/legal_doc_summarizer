## Legal Document Summarizer (LegalAssist)

An end-to-end web application that lets users upload legal documents (contracts, agreements, policies, etc.), automatically summarizes them, extracts key details, and enables RAG-based question answering over the documents using modern NLP techniques.

This README is intentionally **detailed** so that you can directly reuse and expand it into a longer (20–30 page) academic/major-project report.

---

## 1. Problem Statement

**Legal documents are long, complex, and full of technical language.** Non-experts struggle to understand:
- What they are agreeing to
- Their rights and obligations
- Hidden risks, penalties, or unusual clauses

Reading each document manually takes time and requires legal literacy. The goal of this project is to build an **AI-powered assistant** that:
- Accepts legal documents in common formats (PDF, DOCX, images)
- Extracts and preprocesses the text
- Generates **structured summaries** and **key extracted details**
- Stores semantic representations in a **vector database**
- Allows users to **chat** with their documents using RAG (Retrieval-Augmented Generation)

The system is designed as a **full-stack application** with:
- **Backend**: FastAPI, ChromaDB, SentenceTransformers, Ollama LLM
- **Frontend**: React + Vite + TypeScript + TailwindCSS (modern UI)
- **Persistence**: Local database for users, documents and chat history, plus ChromaDB for vector embeddings

---

## 2. High-Level Features

- **User-friendly UI (LegalAssist)** with a modern, responsive design
- **User Authentication** (Google-based OAuth; JWT-based auth in the API)
- **Document Upload**
  - Support for multiple legal document formats (PDF, DOCX, images via OCR)
  - Server-side text extraction and cleaning
- **Automatic Summarization**
  - Generates a legal-focused summary:
    - Purpose of the agreement
    - Parties involved
    - Obligations and responsibilities
    - Payment terms
    - Risks / penalties
    - Termination conditions
    - Important dates
- **Key Details Extraction** (structured fields from contracts)
- **Vector Store & RAG**
  - Splits documents into clauses/chunks
  - Embeds chunks with SentenceTransformers
  - Stores embeddings in ChromaDB
  - Retrieves relevant clauses at question time and builds a safe, citation-oriented RAG prompt
- **Interactive Chat Interface**
  - User can ask questions in natural language
  - Answers are backed by retrieved clauses, with explicit instructions to **avoid hallucinations**
- **User Dashboard & History**
  - List of uploaded documents
  - Saved summaries and extracted details
  - Chat history per document

---

## 3. System Architecture Overview

### 3.1 Architecture Diagram (Conceptual)

You can describe or draw the following architecture diagram in your report:

- **Frontend (React / Vite / Tailwind)**
  - Pages: `Index`, `Login`, `Upload`, `Chat`, `Dashboard`, etc.
  - Components: `Navbar`, `ChatBubble`, `LoadingDots`, etc.
  - Uses `src/lib/api.ts` to call backend REST endpoints.

- **Backend (FastAPI)**
  - `app/main.py`: Application entry, router registration, CORS
  - Routers:
    - `routers/auth.py`: Authentication & Google OAuth/JWT
    - `routers/upload.py`: File upload, text extraction, summarization, ingestion into vector store
    - `routers/query.py`: Possibly general search/query endpoint
    - `routers/ask.py`: RAG-based question answering endpoint
    - `routers/user_data.py`: User documents, chats, and history
  - Services:
    - `services/extract_text.py`: Text extraction from PDF, DOCX, images (via OCR)
    - `services/chunker.py` (via `util/chunker.py`): Document chunking into clauses
    - `services/vector_store.py`: ChromaDB vector operations
    - `services/summarizer.py`: LLM-based summary generation via Ollama
    - `services/extract_details.py`: Key contract details extraction
    - `services/ingest_document.py`: Pipeline to process and store new documents
  - Persistence:
    - `database.py`, `models.py`: SQLAlchemy models for users, documents, chat messages
    - `legal_docs.db`: SQLite database file
    - `chroma_db/`: ChromaDB persistent index for embeddings

- **External / Local AI Components**
  - **Ollama** running locally with a model like `mistral`
  - **SentenceTransformers** embedding model: `sentence-transformers/all-MiniLM-L6-v2`

Data flow:
1. User logs in and uploads a document from the frontend.
2. Backend extracts text, chunks it, generates a summary and details.
3. Chunks are embedded and stored in ChromaDB with metadata.
4. User opens the chat page for a specific document and asks questions.
5. Backend retrieves the most relevant clauses from ChromaDB, builds a RAG prompt, calls Ollama, and returns the answer + used clauses.
6. Both user messages and AI answers are stored in the relational database as chat history.

---

## 4. Backend: Detailed Design & Analysis

### 4.1 FastAPI Application Setup (`app/main.py`)

Key responsibilities:
- Create database tables from SQLAlchemy models via `Base.metadata.create_all(bind=engine)`.
- Initialize the FastAPI application with title and version.
- Configure CORS middleware for the frontend (currently `allow_origins=["*"]` for development).
- Register all routers:
  - Authentication: `/api/auth`
  - User data: `/api/user`
  - Document upload & query: `/api/upload`, `/api/query`
  - RAG Q&A: `/api/ask`

The root route (`/`) returns a simple JSON message to verify the backend is running.

### 4.2 RAG Question Answering (`app/routers/ask.py`)

**Core flow of `/api/ask`:**

1. **Input Model (`AskRequest`)**
   - `question: str` (required)
   - `doc_id: Optional[str]` (optional filter to restrict to a specific document)
   - `top_k: int = 3` (how many chunks to retrieve)

2. **Vector Store Initialization**
   - Uses `VectorStore` with parameters:
     - `collection_name="legal_docs"`
     - `persist_directory="./chroma_db"`
     - `embedding_model_name="sentence-transformers/all-MiniLM-L6-v2"`
   - This shared instance `vs` is used to query the vector database.

3. **Retrieval**
   - Validates the question length.
   - Builds an optional `where` filter if `doc_id` is provided: `{ "doc_id": req.doc_id }`.
   - Calls `vs.query()` with:
     - `query_text=req.question`
     - `top_k=req.top_k`
     - `include=["documents", "metadatas", "distances"]`
     - `where=where_filter`
   - Returns a set of `documents` (chunks), `metadatas`, `distances`, and `ids`.

4. **No-Context Safe Response**
   - If no chunks are found, the endpoint returns a success response with:
     - Answer: "The document does not contain this information."
     - Empty lists for clauses and chunks.

5. **Prompt Construction (RAG Prompt)**
   - Function `build_rag_prompt(question, context_chunks)` builds a prompt that:
     - Labels each chunk as `[CLAUSE i]`.
     - Explicitly instructs the model to:
       - Use **only** the provided clauses
       - Avoid hallucinations
       - Answer in full sentences and be legally precise
       - If the answer is not contained, respond **exactly**: "The document does not contain this information."

6. **Answer Generation**
   - Calls `generate_summary(rag_prompt)` from `services/summarizer.py` (despite the name, here it’s used as a general text generation function).
   - If the LLM call fails, returns a fallback answer: "The answer could not be generated due to an internal error."

7. **Response Object**
   - Contains:
     - `status`: "success"
     - `question`: original question
     - `answer`: the generated answer
     - `used_clauses`: list of clause texts (chunks) used
     - `raw_chunks`: detailed info per chunk (clause_number, text, metadata, distance).

This design is suitable for a **RAG-based legal assistant** and easy to analyze in a report (retrieval → prompt → generation → response).

### 4.3 Summarization Service (`app/services/summarizer.py`)

**Goal:** Interact with a local Ollama instance to generate summaries and answers.

- Config:
  - `OLLAMA_URL = "http://localhost:11434/api/generate"`
  - `MODEL_NAME = "mistral"` (can be changed to any available Ollama model, like `gemma`, etc.)

- `query_ollama(prompt: str, max_tokens: int = 256) -> str`
  - Sends a POST request to the Ollama server with JSON payload:
    - `model`, `prompt`, `options` (`temperature`, `num_predict`)
  - Supports streaming NDJSON responses (`Content-Type: application/x-ndjson`):
    - Iterates over `response.iter_lines()`, decodes JSON per line, concatenates `"response"` tokens.
  - Fallback: if not streaming, reads `response.json()["response"]`.
  - Error handling: prints error and returns a generic failure message.

- `build_summary_prompt(text: str) -> str`
  - Constructs a prompt that instructs the model to summarize a legal document focusing on:
    - Purpose, parties, obligations, payments, risks, termination, dates.
  - Emphasizes **precision** and **no hallucinations**.

- `generate_summary(text: str, max_tokens: int = 256) -> str`
  - Currently a thin wrapper that directly calls `query_ollama(text, max_tokens)`.
  - In the ingestion pipeline, you would typically call `build_summary_prompt(text)` and then `generate_summary` with that prompt.

### 4.4 Vector Store (`app/services/vector_store.py`)

The `VectorStore` class encapsulates all interaction with ChromaDB and SentenceTransformers.

Key design points:

- **Initialization**
  - Creates a `PersistentClient` with a directory path (default `./chroma_db`) so embeddings persist across runs.
  - If `allow_reset` is `True`, can reset an existing collection.
  - Logs collection usage and errors.

- **Embedding Model Management**
  - Lazy loads the SentenceTransformers model on first use.
  - Uses `SentenceTransformer(embedding_model_name)`.

- **Embedding Method**
  - `embed_texts(texts: List[str], batch_size: int = 32) -> List[List[float]]`
  - Encodes in batches to avoid memory issues.

- **Adding Documents**
  - `add_documents(ids, documents, metadatas=None, batch_size=64)`
  - Checks length consistency
  - For each batch:
    - Computes embeddings
    - Calls `collection.add()` with ids, documents, metadatas, embeddings

- **Upserting Documents**
  - Similar logic using `collection.upsert()`

- **Query**
  - `query(query_text, top_k=5, include=None, where=None)`
  - Embeds the query text
  - Calls `collection.query()` with:
    - `query_embeddings`, `n_results`, `include`, `where`
  - Normalizes results into a flat structure and returns documents, metadatas, distances, ids.

- **Utility Methods**
  - `delete_by_id(ids)`
  - `reset_collection()`
  - `get_collection_stats()`
  - `add_single(id_, document, metadata=None)` (convenience wrapper)

In your report, you can emphasize:
- Why a **vector store** is needed for semantic search
- Trade-offs of sentence-transformer embeddings vs. TF-IDF / BM25
- Benefits of persistent local vector DB (Chroma) over in-memory only solutions

### 4.5 Document Ingestion & Extraction

Although not fully shown here, the backend includes services like:
- `extract_text.py`: uses `pdfplumber`, `python-docx`, `pytesseract`, and `Pillow` for OCR to get plain text from multiple document types.
- `util/chunker.py`: splits long documents into smaller semantically-coherent chunks/clauses to feed to the vector store.
- `extract_details.py`: extracts structured key details (like parties, dates, amounts) using rule-based or model-based techniques.
- `ingest_document.py`: orchestrates extraction → chunking → embeddings → storing in Chroma + DB.

You can describe this as a **pipeline** in your report:
1. Input file → 2. Text extraction → 3. Cleaning & normalization → 4. Chunking → 5. Embedding & vector store → 6. Summary + details → 7. Persist in DB.

### 4.6 Database & Models

The backend uses SQLAlchemy models defined in `models.py` and a SQLAlchemy engine in `database.py` (not shown here, but inferred from imports and `legal_docs.db`). Typical entities you can describe:

- **User**
  - id, email, name, avatar, auth provider info
- **Document**
  - id, filename, internal `doc_id` (used as metadata key in Chroma)
  - summary (text), details (JSON), chunks_created
  - created_at timestamp
- **ChatMessage**
  - id, document_id (foreign key), content
  - is_user (boolean)
  - used_clauses (JSON list)
  - created_at

These are used by:
- `user_data` router for documents and history
- Chat endpoints to load/save messages

---

## 5. Frontend: Detailed Design & Analysis

### 5.1 Tech Stack

- **React + TypeScript** (Vite-based project)
- **TailwindCSS** for styling & utility classes
- **Lucide-react** icons for modern UI elements
- Routing via **React Router**
- Bundler: Vite (`vite.config.ts`)

Key project files:
- `src/pages/Index.tsx`: Landing / marketing page
- `src/pages/Chat.tsx`: Chat interface with the uploaded document
- `src/lib/api.ts`: All REST API calls to the backend
- `src/components/Navbar.tsx`, `ChatBubble.tsx`, `LoadingDots.tsx`, etc.

### 5.2 Landing Page (`src/pages/Index.tsx`)

The `Index` component is the **marketing & onboarding** page of LegalAssist.

UI characteristics:
- Full-screen gradient background (`from-slate-950 via-slate-900 to-slate-950`)
- Fixed navbar with logo (`Scale` icon + "LegalAssist" title) and Sign In / Get Started CTAs
- Hero section:
  - Big headline: "Understand Legal Documents in Seconds"
  - Subheadline describing AI-powered summaries & Q&A
  - Primary CTA: `Start Analyzing Free` → routes to `/login`
  - Secondary CTA: `See How It Works` → scroll/anchor to features section
- Features section listing:
  - **Instant Analysis**
  - **Natural Q&A**
  - **Secure & Private**
- "How It Works" section showing 3-step workflow:
  1. Upload Document
  2. AI Analysis
  3. Chat & Understand
- Final CTA block encouraging the user to get started
- Footer with short disclaimer: *"Powered by AI. Not a substitute for legal advice."*

In your report, you can analyze this as:
- A UX flow that reduces friction before upload
- Clearly communicates value propositions
- Uses modern design patterns (glassmorphism, gradients, cards, icons)

### 5.3 Chat Page (`src/pages/Chat.tsx`)

The `Chat` component is the **core interaction interface** with a specific document.

**State & Props**:
- Uses `useLocation` and `useNavigate` from React Router. Expects `LocationState` object containing:
  - `documentId: number`
  - `docId: string` (internal id for vector store filtering)
  - `fileName: string`
  - `summary: string`
  - `details: Record<string, unknown>`

- Local state:
  - `messages: Message[]` (chat history)
  - `input: string` (current user input)
  - `isLoading: boolean` (request in progress)
  - `loadingHistory: boolean` (initial chat history loading)
  - `error: string | null` (error message)
  - `showSummaryModal: boolean` (toggle summary modal)

**Lifecycle / Effects**:
- On mount, if `state` is missing, redirects to `/upload` (ensures chat is tied to a document).
- Loads chat history from backend via `getChatMessages(state.documentId)`:
  - Maps response to `Message` objects
  - Updates `messages`
- Scrolls to bottom whenever messages or `isLoading` change.

**Handling User Input**:
- `handleSubmit` on form submission:
  - Validates input and state
  - Appends a user message to local state
  - Clears `input` and sets `isLoading=true`
  - Saves the user message via `saveChatMessage`
  - Calls `askQuestion(trimmedInput, state.docId)` to get AI response
  - Saves the AI response to backend with `used_clauses`
  - Appends AI message to state
- `handleKeyDown` implements **Enter to send, Shift+Enter for newline** behavior.

**UI Layout**:
- Top `Navbar`
- Document info bar (filename, status, button to view summary)
- Main chat area:
  - If `loadingHistory`: simple animated loading indicators
  - If no messages yet: a helper section with suggested questions (“What are the key terms?”, etc.)
  - Otherwise: list of `ChatBubble` components, each showing message content, time, and optionally used clauses
  - Shows `LoadingDots` while awaiting AI response
  - Shows an error banner if `error` is not null
- Input area at the bottom:
  - Auto-growing `<textarea>`
  - Send button (disabled while loading or empty)
  - Hint text about keyboard shortcuts

**Summary Modal**:
- Opens when `View Summary` button is clicked in the document info bar
- Shows:
  - "AI Summary" card with `state.summary`
  - "Extracted Details" list, rendered via `renderDetailValue`, which handles arrays, objects, and primitive values nicely

In your report, emphasize how this page:
- Integrates with RAG backend using `docId`
- Manages both **UX** (smooth scrolling, modals, loading states) and **state management**
- Provides transparency by optionally showing which clauses were used (through `usedClauses`)

### 5.4 API Layer (`src/lib/api.ts`)

Centralized API client for the frontend.

**Configuration**:
- `API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"`
- All endpoints built relative to `API_BASE_URL`:
  - `/api/upload`, `/api/ask`, `/api/query`
  - `/api/auth/google`, `/api/auth/me`
  - `/api/user/documents`, `/api/user/chats`, `/api/user/history`

**Auth Helpers**:
- `getToken`, `setToken`, `removeToken` store JWT in `localStorage`
- `authHeaders()` attaches `Authorization: Bearer <token>` if available

**Key Functions**:
- `uploadDocument(file: File)` – uploads a document via `FormData` to `/api/upload`
- `askQuestion(question: string, docId?: string, top_k = 3)` – POSTs to `/api/ask`
- `googleAuth(googleToken: string)` – obtains `access_token` + user info
- `getCurrentUser()` – fetches `/api/auth/me`
- `getUserDocuments()`, `saveDocument()` – for documents CRUD
- `getChatMessages(documentId)`, `saveChatMessage(data)` – for chat history
- `getUserHistory()` – aggregated view of user documents and recent chats

This separation makes it easy to:
- Swap backend URL (e.g., for production)
- Analyze network flows in your report

---

## 6. End-to-End Workflow

You can describe the **full user journey** as follows:

1. **Visit Landing Page**
   - User learns what LegalAssist does.
   - Clicks **Get Started** or **Sign In**.

2. **Authentication**
   - User signs in with Google.
   - Frontend receives a JWT and stores it via `setToken`.

3. **Upload Document**
   - User selects a legal document (PDF, DOCX, image).
   - Frontend POSTs via `uploadDocument()` to `/api/upload`.

4. **Backend Processing**
   - Extracts text from the document.
   - Cleans and chunks text into clauses.
   - Embeds chunks and stores them in ChromaDB with metadata containing `doc_id`.
   - Calls the summarization service to generate a high-level summary.
   - Extracts key details and stores them, along with summary and metadata, in the relational DB.

5. **Display Summary & Details**
   - Backend responds with `doc_id`, `summary`, `details`, `chunks_created`.
   - Frontend navigates to the `Chat` page with this state.

6. **Chat with the Document**
   - User asks questions.
   - Frontend calls `/api/ask` with question + `doc_id`.
   - Backend retrieves relevant clauses from ChromaDB, builds RAG prompt, calls Ollama, and returns answer + clause info.
   - Both user question and AI answer are stored as chat messages.

7. **History & Re-Use**
   - User can later revisit documents and previous chats from the dashboard (via `getUserDocuments()` and `getUserHistory()`).

---

## 7. Installation & Setup

### 7.1 Prerequisites

- **Python** 3.10+ (recommended)
- **Node.js** 18+ and **npm** or **bun** for frontend
- **Ollama** installed and running locally with the `mistral` model (or another configured model)
- (Optional) A virtual environment for Python dependencies

### 7.2 Backend Setup

From the project root (`LegalDocSummarizer`):

```bash
# 1. Create and activate virtual environment (Windows PowerShell)
python -m venv venv
./venv/Scripts/Activate.ps1

# 2. Install backend dependencies
pip install -r requirements.txt

# 3. (If needed) install additional deps not in requirements
pip install "fastapi[all]" "sqlalchemy" "pydantic" "requests" "python-multipart" "uvicorn[standard]"
```

Configure and run Ollama:

```bash
# Install ollama from official website
# Then pull the mistral model
ollama pull mistral

# Start ollama service (if not already running)
ollama serve
```

Run the FastAPI backend:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The backend will:
- Initialize the database (`legal_docs.db`)
- Initialize ChromaDB in `./chroma_db`
- Expose REST API under `http://127.0.0.1:8000`

### 7.3 Frontend Setup

From the `frontend` directory:

```bash
cd frontend

# Install dependencies
npm install
# or
bun install
```

Create a `.env` file in `frontend` (if not already present):

```env
VITE_API_URL=http://127.0.0.1:8000
```

Run the development server:

```bash
npm run dev
# or
bun dev
```

The frontend will be available typically at `http://localhost:5173` (or another port shown in the terminal).

---

## 8. Security, Privacy, and Limitations

- **Security**
  - JWT-based authentication for API endpoints that require a logged-in user.
  - CORS configured for frontend origin (currently permissive in development).

- **Privacy**
  - Documents and embeddings are stored locally (`legal_docs.db` and `chroma_db/`).
  - No document content is sent to external cloud APIs; the LLM (Ollama) runs locally.

- **Limitations**
  - Not a replacement for professional legal advice.
  - OCR quality for scanned documents depends on `pytesseract` and input quality.
  - Embedding model (`all-MiniLM-L6-v2`) has limited context length; very long clauses may need further chunking.

You can elaborate these in your report with risk analysis and mitigation strategies.

---

## 9. Possible Extensions and Future Work

These are good material for the "Future Work" section of your 30-page report:

- Support for **multi-document RAG** (cross-document analysis)
- Clause-level **risk scoring** or **classification** (e.g., high-risk, unusual clauses)
- Integration with **external legal knowledge bases** for better context
- Multi-language document support with language detection and translation
- Improved summarization with structured, hierarchical summaries (sections, bullet points, timelines)
- Exporting summaries and Q&A transcripts as PDF/Word reports
- Deploying backend and frontend to cloud (e.g., Docker + cloud VM) with HTTPS

---

## 10. Using This README for a 30-Page Report

To expand this README into a full-length major-project report, you can:

- **Introduction & Literature Survey (5–8 pages)**
  - Problem description (difficulty of legal language)
  - Existing tools (manual review, basic keyword search, consumer apps)
  - Overview of NLP, embeddings, and RAG in the legal domain

- **System Analysis (5–7 pages)**
  - Detailed requirements (functional & non-functional)
  - Use cases and user stories (e.g., a non-lawyer reviewing a rental agreement)
  - Architecture diagrams and component descriptions (frontend, backend, vector store, database, LLM)

- **Design & Implementation (8–10 pages)**
  - Backend design: key modules and services (upload, extraction, summarization, RAG)
  - Frontend design: UI/UX, navigation, state management
  - Database schema and ER diagrams
  - Sequence diagrams for: upload flow, RAG query flow, chat flow

- **Experiments, Evaluation & Results (5–7 pages)**
  - Test on multiple legal documents (leases, NDAs, service agreements)
  - Qualitative evaluation of summaries and answers
  - Performance metrics: response times, chunk counts, etc.
  - User feedback or heuristic evaluation of UX

- **Conclusion & Future Work (2–3 pages)**
  - Summary of what was built and its impact
  - Limitations (technical and legal)
  - Future enhancements (section 9)

Use code snippets, screenshots of the UI, logs of example Q&A, and excerpts of legal texts to illustrate how the system behaves in practice.

---

## 11. Folder Structure (Simplified)

```text
LegalDocSummarizer/
  app/
    main.py
    database.py
    models.py
    routers/
      auth.py
      upload.py
      query.py
      ask.py
      user_data.py
    services/
      extract_text.py
      extract_details.py
      ingest_document.py
      summarizer.py
      vector_store.py
    util/
      chunker.py
  frontend/
    src/
      pages/
        Index.tsx
        Chat.tsx
      lib/
        api.ts
      components/
        Navbar.tsx
        ChatBubble.tsx
        LoadingDots.tsx
    vite.config.ts
    tailwind.config.ts
  chroma_db/
  legal_docs.db
  requirements.txt
  README.md
```

This structure and explanation should give you a strong base for both **using** the project and **writing a detailed academic report** about it.
# legal_doc_summarizer
