import io
from pydantic import BaseModel
from typing import List, Optional
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pypdf import PdfReader
from app.orchestrator.orchestrator import career_orchestrator
from app.agents.assessment_agent import generate_assessment
from app.agents.job_matching_agent import match_jobs
from app.agents.interview_agent import evaluate_and_next_question
from app.agents.career_agent import run_career_agent

app = FastAPI(title="AGENTSUNITY AI Engine", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class AssessmentReq(BaseModel):
    skills: List[str] = []
    target_role: str = "Full Stack AI Engineer"

class JobMatchReq(BaseModel):
    skills: List[str] = []
    target_role: str = "Full Stack AI Engineer"

class InterviewReq(BaseModel):
    target_role: str = "Full Stack AI Engineer"
    difficulty: str = "Medium"
    previous_question: str = ""
    user_answer: str = ""

class CareerReq(BaseModel):
    target_role: str = "Full Stack AI Engineer"
    ats_score: int = 0
    readiness_score: int = 0
    missing_skills: List[str] = []

@app.get("/health")
def health():
    return {"status": "OK", "service": "AGENTSUNITY Python AI Engine"}

@app.post("/api/ai/analyze-resume")
async def analyze_resume(
    file: UploadFile = File(...),
    target_role: str = Form("Full Stack AI Engineer")
):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF resumes are supported")

    content = await file.read()
    reader = PdfReader(io.BytesIO(content))
    extracted_text = "\n".join(page.extract_text() or "" for page in reader.pages).strip()

    if not extracted_text:
        raise HTTPException(status_code=400, detail="Could not extract text from PDF")

    result = career_orchestrator.invoke({
        "resume_text": extracted_text,
        "target_role": target_role,
        "ats_score": 0,
        "extracted_skills": [],
        "missing_skills": [],
        "summary": "",
        "readiness_score": 0,
        "skill_gaps": [],
        "roadmap": []
    })
    return result

@app.post("/api/ai/assessment")
def api_assessment(req: AssessmentReq):
    return {"questions": generate_assessment(req.skills, req.target_role)}

@app.post("/api/ai/job-match")
def api_job_match(req: JobMatchReq):
    return {"jobs": match_jobs(req.skills, req.target_role)}

@app.post("/api/ai/interview")
def api_interview(req: InterviewReq):
    return evaluate_and_next_question(req.target_role, req.difficulty, req.previous_question, req.user_answer)

@app.post("/api/ai/career-plan")
def api_career(req: CareerReq):
    return run_career_agent(req.target_role, req.ats_score, req.readiness_score, req.missing_skills)