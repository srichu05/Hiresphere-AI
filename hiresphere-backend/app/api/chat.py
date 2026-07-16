from fastapi import APIRouter, HTTPException, Header
from app.models.schemas import ChatRequest, ChatResponse
from app.services.gemini_service import chat_with_context
from app.services.supabase_service import get_analysis, save_chat_message

router = APIRouter(prefix="/api/chat", tags=["Chat"])


@router.post("", response_model=ChatResponse)
async def chat(
    request: ChatRequest,
    x_user_id: str = Header(default="anonymous")
):
    if not request.messages:
        raise HTTPException(400, "No messages provided.")

    # Fetch resume context if analysis_id is provided
    resume_context = request.resume_context or ""
    if request.analysis_id and not resume_context:
        analysis = get_analysis(request.analysis_id)
        if analysis:
            resume_context = (
                f"Technical Skills: {analysis.get('technical_skills', [])}\n"
                f"Soft Skills: {analysis.get('soft_skills', [])}\n"
                f"Top Roles: {analysis.get('role_matches', [])}\n"
                f"AI Summary: {analysis.get('ai_summary', '')}\n"
            )

    # Convert pydantic messages to plain dicts for Gemini
    messages = [{"role": m.role, "content": m.content} for m in request.messages]

    reply = chat_with_context(messages, resume_context)

    # Persist last user message + reply
    if request.analysis_id:
        last_user_msg = messages[-1]["content"]
        save_chat_message(x_user_id, request.analysis_id, "user", last_user_msg)
        save_chat_message(x_user_id, request.analysis_id, "assistant", reply)

    return ChatResponse(reply=reply)
