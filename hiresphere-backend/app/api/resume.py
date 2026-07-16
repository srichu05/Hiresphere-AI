from fastapi import APIRouter, UploadFile, File, HTTPException, Header
from app.nlp.parser import extract_text
from app.nlp.preprocessor import preprocess
from app.nlp.extractor import extract_skills
from app.nlp.matcher import match_roles, gap_analysis
from app.services.gemini_service import analyze_resume
from app.services.supabase_service import save_analysis, get_analysis, get_user_history
from app.models.schemas import ResumeUploadResponse

router = APIRouter(prefix="/api/resume", tags=["Resume"])

ALLOWED_TYPES = {"application/pdf", "text/plain"}


@router.post("/upload", response_model=ResumeUploadResponse)
async def upload_resume(
    file: UploadFile = File(...),
    x_user_id: str = Header(default="anonymous"),
):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(400, "Only PDF and TXT files are supported.")

    file_bytes = await file.read()
    if len(file_bytes) > 5 * 1024 * 1024:
        raise HTTPException(400, "File too large. Max 5MB.")

    # --- NLP Pipeline ---
    try:
        raw_text = extract_text(file_bytes, file.content_type)
        if not raw_text.strip():
            raise HTTPException(422, "Could not extract text from file.")

        cleaned_text, _ = preprocess(raw_text)
        technical_skills, soft_skills = extract_skills(cleaned_text)
        all_skills = technical_skills + soft_skills
        top_roles = match_roles(all_skills)
        gaps = gap_analysis(all_skills, top_roles)
        ai_summary = analyze_resume(raw_text, technical_skills, soft_skills, top_roles, gaps)

        result = {
            "extracted_skills": technical_skills,
            "soft_skills": soft_skills,
            "role_matches": top_roles,
            "gap_analysis": gaps,
            "ai_summary": ai_summary,
        }

        analysis_id = save_analysis(x_user_id, raw_text, result)

        return ResumeUploadResponse(analysis_id=analysis_id, **result)
    except HTTPException:
        raise
    except Exception as exc:
        # Keep server paths and stack traces out of browser-facing errors.
        raise HTTPException(
            500,
            f"Resume analysis failed: {exc}",
        ) from exc


# IMPORTANT: /history/all MUST be defined BEFORE /{analysis_id}.
# FastAPI matches routes top-to-bottom; without this ordering,
# "history" would be captured as an analysis_id value.
@router.get("/history/all")
async def get_history(x_user_id: str = Header(default="anonymous")):
    return get_user_history(x_user_id)


@router.get("/{analysis_id}")
async def get_resume_analysis(analysis_id: str):
    data = get_analysis(analysis_id)
    if not data:
        raise HTTPException(404, "Analysis not found.")
    # Normalize: DB column is "technical_skills" but frontend expects "extracted_skills"
    if "technical_skills" in data and "extracted_skills" not in data:
        data["extracted_skills"] = data.pop("technical_skills")
    return data
