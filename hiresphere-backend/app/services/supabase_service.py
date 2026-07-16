import os
from typing import Optional
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

_supabase_client: Optional[Client] = None


def _get_client() -> Client:
    """Lazy-initialize the Supabase client so server starts without crashing
    when env vars are not yet configured."""
    global _supabase_client
    if _supabase_client is None:
        url = os.getenv("SUPABASE_URL")
        key = os.getenv("SUPABASE_SERVICE_KEY")
        if not url or not key:
            raise RuntimeError(
                "SUPABASE_URL and SUPABASE_SERVICE_KEY must be set in your .env file. "
                "Copy .env.example to .env and fill in your Supabase project credentials."
            )
        _supabase_client = create_client(url, key)
    return _supabase_client


def save_analysis(user_id: str, raw_text: str, result: dict) -> str:
    """Store resume analysis in Supabase. Returns analysis_id."""
    supabase = _get_client()
    data = {
        "user_id": user_id,
        "raw_text": raw_text[:5000],
        "technical_skills": result["extracted_skills"],
        "soft_skills": result["soft_skills"],
        "role_matches": result["role_matches"],
        "gap_analysis": result["gap_analysis"],
        "ai_summary": result["ai_summary"],
    }
    response = supabase.table("analyses").insert(data).execute()
    return response.data[0]["id"]


def get_analysis(analysis_id: str) -> Optional[dict]:
    """Fetch a single analysis record."""
    supabase = _get_client()
    response = supabase.table("analyses").select("*").eq("id", analysis_id).execute()
    if response.data:
        return response.data[0]
    return None


def get_user_history(user_id: str) -> list:
    """Fetch all analyses for a user, ordered by newest first."""
    supabase = _get_client()
    response = (
        supabase.table("analyses")
        .select("id, created_at, technical_skills, role_matches, ai_summary")
        .eq("user_id", user_id)
        .order("created_at", desc=True)
        .execute()
    )
    return response.data or []


def save_chat_message(user_id: str, analysis_id: str, role: str, content: str):
    """Persist a single chat message."""
    supabase = _get_client()
    supabase.table("chat_messages").insert({
        "user_id": user_id,
        "analysis_id": analysis_id,
        "role": role,
        "content": content
    }).execute()
