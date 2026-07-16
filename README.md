# HireSphere AI

HireSphere AI is a resume-analysis and career-advice application. It combines a
React frontend with a FastAPI backend, Supabase authentication and persistence,
local NLP processing, and Google Gemini-powered chat.

## Project structure

```text
.
├── hiresphere-frontend/   # React 19, Vite, Tailwind CSS
├── hiresphere-backend/    # FastAPI, spaCy, scikit-learn
└── PRD Hiresphere.txt     # Product requirements
```

## Prerequisites

- Node.js and npm
- Python 3.10 or newer
- A Supabase project
- A Google Gemini API key

## Configuration

Create the environment files from the included examples:

```bash
cp hiresphere-frontend/.env.example hiresphere-frontend/.env
cp hiresphere-backend/.env.example hiresphere-backend/.env
```

Set these frontend variables:

```dotenv
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
VITE_API_BASE_URL=http://localhost:8000
```

`VITE_API_BASE_URL` is optional and defaults to `http://localhost:8000`.

Set these backend variables:

```dotenv
SUPABASE_URL=...
SUPABASE_SERVICE_KEY=...
GEMINI_API_KEY=...
GEMINI_MODEL_NAME=...
```

Run [`hiresphere-backend/supabase_schema.sql`](hiresphere-backend/supabase_schema.sql)
in the Supabase SQL editor before using resume history and persistence.

Do not commit either `.env` file. They are excluded by `.gitignore`.

## Install and run

Open two terminals from the project root.

### Backend

```bash
cd hiresphere-backend
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
python -m spacy download en_core_web_sm
python -m uvicorn app.main:app --reload --port 8000
```


### Frontend

```bash
cd hiresphere-frontend
npm install
npm run dev
```

Open <https://hiresphere-ai-gules.vercel.app/>.

The included `start_backend.sh` and `start_frontend.sh` scripts provide
equivalent setup-and-start commands.

## Validation

Run the frontend static checks and production build:

```bash
cd hiresphere-frontend
npm run lint
npm run build
```

Check that the backend imports and compiles:

```bash
cd hiresphere-backend
python -m compileall -q app
python -c "from app.main import app; print(app.title)"
```

## API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Service health check |
| `POST` | `/api/resume/upload` | Upload and analyze a PDF or text resume |
| `GET` | `/api/resume/{analysis_id}` | Fetch one analysis |
| `GET` | `/api/resume/history/all` | Fetch a user's analysis history |
| `POST` | `/api/chat` | Chat with optional resume context |

Authenticated frontend requests send the Supabase user ID in the
`x-user-id` header.

## Current compatibility notes

- The existing backend environment may warn when run with Python 3.9; use
  Python 3.10 or newer for a fresh environment.
- Gemini text generation uses the supported `google-genai` SDK and defaults to
  the stable `gemini-2.5-flash` model.
- The frontend production build succeeds but currently reports a large bundle
  warning. Route-level lazy loading can reduce the initial JavaScript payload.

## Deployment

Yes. The clean split is:

- Frontend on Vercel
- Backend on Render

### Frontend on Vercel

Set these environment variables in the Vercel project:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_API_BASE_URL` set to your Render backend URL, for example
  `https://your-backend.onrender.com`

Use these build settings:

- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`

### Backend on Render

Use these settings for a Python web service:

- Build command: `python -m pip install -r requirements.txt && python -m spacy download en_core_web_sm`
- Start command: `python -m uvicorn app.main:app --host 0.0.0.0 --port $PORT`

Set these environment variables in Render:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_KEY`
- `GEMINI_API_KEY`
- `GEMINI_MODEL_NAME=gemini-2.5-flash`
- `FRONTEND_ORIGINS=https://your-project.vercel.app`
- Optionally `FRONTEND_ORIGIN_REGEX=^https://.*\\.vercel\\.app$`

If you use a custom domain on Vercel, add it to `FRONTEND_ORIGINS` too.
The backend CORS config now reads those values instead of hard-coding localhost
only.
