import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.resume import router as resume_router
from app.api.chat import router as chat_router

app = FastAPI(
    title="HireSphere AI Backend",
    description="NLP-powered Resume Analysis and AI HR Chat Assistant",
    version="1.0.0"
)

def _parse_origins(raw_value: str) -> list[str]:
    return [origin.strip() for origin in raw_value.split(",") if origin.strip()]


frontend_origins = _parse_origins(
    os.getenv(
        "FRONTEND_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000",
    )
)
frontend_origin_regex = os.getenv("FRONTEND_ORIGIN_REGEX", r"^https://.*\.vercel\.app$")

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=frontend_origins,
    allow_origin_regex=frontend_origin_regex,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Root Route
@app.get("/")
def root():
    return {
        "message": "HireSphere AI Backend is Running 🚀"
    }

# Health Check
@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "HireSphere AI Backend"
    }

# API Routers
app.include_router(resume_router)
app.include_router(chat_router)
