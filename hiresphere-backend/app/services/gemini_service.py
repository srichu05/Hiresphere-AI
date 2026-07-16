import os
from typing import List, Optional
from google import genai
from dotenv import load_dotenv

load_dotenv(override=True)

PROXY_ENV_VARS = [
    "http_proxy",
    "HTTP_PROXY",
    "https_proxy",
    "HTTPS_PROXY",
    "all_proxy",
    "ALL_PROXY",
    "grpc_proxy",
    "GRPC_PROXY",
]

for _proxy_var in PROXY_ENV_VARS:
    if _proxy_var in os.environ:
        print(f"Clearing proxy env var at module import: {_proxy_var}")
        del os.environ[_proxy_var]

SUPPORTED_GEMINI_MODELS = [
    "gemini-2.5-flash",
    "gemini-2.5-flash-lite",
]


def _clear_proxy_env():
    for var in PROXY_ENV_VARS:
        if var in os.environ:
            print(f"Clearing proxy env var: {var}")
            del os.environ[var]


def _create_client():
    _clear_proxy_env()
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError(
            "GEMINI_API_KEY must be set in your .env file. "
            "Copy .env.example to .env and fill in your Gemini API key."
        )
    return genai.Client(api_key=api_key)


def _normalize_model_name(model_name: Optional[str]) -> Optional[str]:
    if not model_name:
        return None
    normalized = model_name.strip()
    if normalized.lower().startswith("gemini_model_name="):
        normalized = normalized.split("=", 1)[1].strip()
    return normalized or None


def _model_candidates():
    requested_model_name = _normalize_model_name(os.getenv("GEMINI_MODEL_NAME"))
    if not requested_model_name:
        requested_model_name = SUPPORTED_GEMINI_MODELS[0]
    candidates = [requested_model_name] + [m for m in SUPPORTED_GEMINI_MODELS if m != requested_model_name]
    return candidates


def _generate_with_fallback(prompt: str):
    client = _create_client()
    last_exc = None
    for candidate in _model_candidates():
        try:
            response = client.models.generate_content(
                model=candidate,
                contents=prompt,
            )
            if not response.text:
                raise RuntimeError(
                    f"Gemini model {candidate} returned an empty response."
                )
            print(f"Using Gemini model: {candidate}")
            return response
        except Exception as exc:
            last_exc = exc
            msg = str(exc).lower()
            if (
                "not found" in msg
                or "not supported" in msg
                or "404" in msg
            ):
                print(f"Gemini model {candidate} unsupported, trying next candidate.")
                continue
            raise
    raise RuntimeError(
        f"Gemini generation failed for all candidate models: {', '.join(_model_candidates())}. "
        f"Last error: {last_exc}"
    )


def analyze_resume(
    resume_text: str,
    technical_skills: List[str],
    soft_skills: List[str],
    top_roles: List[dict],
    gaps: dict
) -> str:
    """
    Sends extracted resume data to Gemini for rich narrative analysis.
    """
    prompt = f"""
You are an expert HR consultant and career coach.

Analyze the following resume data and provide:
1. A 2-3 sentence professional summary of the candidate
2. Top 3 recommended job roles with reasoning
3. Key strengths based on extracted skills
4. Actionable improvement plan to fill skill gaps
5. One specific learning resource per gap skill

Extracted Technical Skills: {", ".join(technical_skills) or "None found"}
Extracted Soft Skills: {", ".join(soft_skills) or "None found"}
Top Matching Roles: {[f"{r['role']} ({r['score']}%)" for r in top_roles[:3]]}
Skill Gaps by Role: {gaps}

Resume Text (first 2500 chars):
{resume_text[:2500]}

Keep the response structured, professional, and concise.
"""
    response = _generate_with_fallback(prompt)
    return response.text


def chat_with_context(messages: List[dict], resume_context: str) -> str:
    """
    Multi-turn HR chatbot using Gemini with resume context injected as system context.
    messages: [{"role": "user"/"assistant", "content": "..."}]
    """
    system_context = f"""You are HireSphere AI, an expert HR assistant and career coach.
You have access to the user's resume analysis. Answer all questions based on this context.
Be concise, helpful, and career-focused.

Resume Context:
{resume_context[:2000] if resume_context else "No resume uploaded yet."}
---
"""
    # Build conversation history as a single prompt for Gemini
    history_text = ""
    for msg in messages[:-1]:  # all but last
        role_label = "User" if msg["role"] == "user" else "Assistant"
        history_text += f"{role_label}: {msg['content']}\n"

    last_user_msg = messages[-1]["content"] if messages else ""

    full_prompt = f"{system_context}\n{history_text}User: {last_user_msg}\nAssistant:"

    response = _generate_with_fallback(full_prompt)
    return response.text
