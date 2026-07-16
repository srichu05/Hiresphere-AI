# HireSphere AI — Backend

## Setup in VSCode

### 1. Create virtual environment
```bash
python -m venv venv
source venv/bin/activate        # Mac/Linux
venv\Scripts\activate           # Windows
```

### 2. Install dependencies
```bash
pip install -r requirements.txt
python -m spacy download en_core_web_sm
```

### 3. Configure environment
```bash
cp .env.example .env
# Fill in GEMINI_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_KEY
```

### 4. Setup Supabase
- Run `supabase_schema.sql` in your Supabase SQL editor

### 5. Run the server
```bash
uvicorn app.main:app --reload
```
API runs at: https://hiresphere-ai-backend.onrender.com 

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/resume/upload` | Upload PDF/TXT resume → full analysis |
| GET | `/api/resume/{id}` | Fetch analysis by ID |
| GET | `/api/resume/history/all` | User's analysis history |
| POST | `/api/chat` | Multi-turn HR chat with resume context |
| GET | `/health` | Health check |

## Headers
All endpoints accept `x-user-id` header (Supabase user UUID from frontend auth).

## Gemini Model
Using `gemini-2.5-flash` by default through the `google-genai` SDK.
Override `GEMINI_MODEL_NAME` in `.env` if you want to try another supported model.

## Deployment notes

If you deploy the backend on Render, set `FRONTEND_ORIGINS` to your Vercel
frontend URL so browser requests are accepted by CORS.
