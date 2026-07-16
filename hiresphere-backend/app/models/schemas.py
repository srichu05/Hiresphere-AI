from pydantic import BaseModel
from typing import Optional


class ResumeUploadResponse(BaseModel):
    analysis_id: str
    extracted_skills: list[str]
    soft_skills: list[str]
    role_matches: list[dict]       # [{"role": str, "score": float}]
    gap_analysis: dict             # {"role": [missing_skills]}
    ai_summary: str


class ChatMessage(BaseModel):
    role: str                      # "user" or "assistant"
    content: str


class ChatRequest(BaseModel):
    messages: list[ChatMessage]
    resume_context: Optional[str] = ""
    analysis_id: Optional[str] = ""


class ChatResponse(BaseModel):
    reply: str
