from pydantic import BaseModel
from typing import List, Optional

class ResumeAnalysisRequest(BaseModel):
    resume_text: str
    target_role: str = "Full Stack AI Engineer"

class SkillGap(BaseModel):
    skill: str
    current_level: int
    required_level: int
    priority: str

class RoadmapStep(BaseModel):
    step: int
    topic: str
    duration: str
    action_item: str

class OrchestratorOutput(BaseModel):
    ats_score: int
    readiness_score: int
    extracted_skills: List[str]
    missing_skills: List[str]
    summary: str
    skill_gaps: List[SkillGap]
    roadmap: List[RoadmapStep]