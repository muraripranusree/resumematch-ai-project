"""FastAPI backend for ResumeMatch AI."""

from __future__ import annotations

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from analyzer import ResumeExtractionError, analyze_resume

MAX_UPLOAD_BYTES = 10 * 1024 * 1024  # 10 MB

app = FastAPI(
    title="ResumeMatch AI API",
    description="Local NLP-powered resume and job description analyzer using PyMuPDF and scikit-learn.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ScoreBreakdown(BaseModel):
    tfidf_similarity: float
    skill_match_score: float
    keyword_match_score: float


class AnalysisSummary(BaseModel):
    resume_word_count: int
    resume_page_count: int
    jd_word_count: int
    jd_skills_count: int
    matched_skills_count: int
    missing_skills_count: int
    present_keywords_count: int
    missing_keywords_count: int
    quantified_metrics_count: int


class SkillItem(BaseModel):
    skill: str
    category: str


class CategoryBreakdownItem(BaseModel):
    category: str
    matched: int
    total: int
    percentage: float


class KeywordItem(BaseModel):
    keyword: str
    importance: float
    jd_count: int
    resume_count: int


class SectionCheck(BaseModel):
    section: str
    present: bool


class SuggestionItem(BaseModel):
    priority: str
    category: str
    title: str
    description: str


class AnalysisResponse(BaseModel):
    filename: str
    overall_score: float
    fit_label: str
    scoring_note: str
    scores: ScoreBreakdown
    summary: AnalysisSummary
    matched_skills: list[SkillItem]
    missing_skills: list[SkillItem]
    additional_skills: list[SkillItem]
    category_breakdown: list[CategoryBreakdownItem]
    present_keywords: list[KeywordItem]
    missing_keywords: list[KeywordItem]
    sections: list[SectionCheck]
    suggestions: list[SuggestionItem]
    resume_preview: str


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok", "service": "ResumeMatch AI API"}


@app.post("/analyze", response_model=AnalysisResponse)
async def analyze(
    resume: UploadFile = File(..., description="PDF resume file"),
    job_description: str = Form(..., description="Target job description text"),
) -> AnalysisResponse:
    if not resume or not resume.filename:
        raise HTTPException(status_code=400, detail="Please upload a PDF resume file.")

    filename = resume.filename
    is_pdf_ext = filename.lower().endswith(".pdf")
    is_pdf_mime = (resume.content_type or "").lower() in {
        "application/pdf",
        "application/x-pdf",
        "application/octet-stream",
    }
    if not is_pdf_ext and not is_pdf_mime:
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are supported. Please upload a .pdf resume.",
        )

    if not job_description or not job_description.strip():
        raise HTTPException(
            status_code=400,
            detail="Job description cannot be empty. Please paste a job description.",
        )

    pdf_bytes = await resume.read()
    if len(pdf_bytes) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413,
            detail="PDF file is too large. Please upload a file smaller than 10 MB.",
        )

    try:
        result = analyze_resume(
            pdf_bytes=pdf_bytes,
            job_description=job_description,
            filename=filename,
        )
    except ResumeExtractionError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="An unexpected error occurred while analyzing the resume.",
        ) from exc

    return AnalysisResponse(**result)
