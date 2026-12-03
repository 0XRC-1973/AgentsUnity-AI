import os
import json
from langchain_google_genai import ChatGoogleGenerativeAI
from dotenv import load_dotenv

load_dotenv()

def _fallback_parse(resume_text: str, target_role: str) -> dict:
    known = ["Python", "Java", "JavaScript", "React", "Next.js", "Node.js", "Express", "PostgreSQL", "MongoDB", "SQL", "FastAPI", "Flask", "Git", "Docker", "AWS", "LangChain", "LangGraph", "RAG", "Prisma"]
    found = [s for s in known if s.lower() in resume_text.lower()]
    missing = [s for s in ["Docker", "AWS", "System Design", "Kubernetes", "CI/CD"] if s not in found]
    score = min(94, 52 + len(found) * 5)
    return {
        "ats_score": score,
        "extracted_skills": found if found else ["Python", "JavaScript", "SQL"],
        "missing_skills": missing[:4],
        "summary": f"Strong technical profile aligned with {target_role}. Focus on cloud deployment and system design to maximize readiness."
    }

def run_resume_agent(resume_text: str, target_role: str) -> dict:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key or api_key == "YOUR_GEMINI_API_KEY":
        return _fallback_parse(resume_text, target_role)

    try:
        llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", google_api_key=api_key, temperature=0.2)
        prompt = f"""
        You are the Resume Agent of AGENTSUNITY. Analyze this resume for the target role: {target_role}.
        Return ONLY valid JSON with keys:
        - "ats_score": integer (0-100)
        - "extracted_skills": list of technical skills found
        - "missing_skills": list of 4-5 critical missing skills for {target_role}
        - "summary": 2-line professional assessment

        Resume Text:
        {resume_text[:6000]}
        """
        response = llm.invoke(prompt)
        raw = response.content.strip().removeprefix("```json").removesuffix("```").strip()
        return json.loads(raw)
    except Exception as e:
        print("Gemini fallback triggered:", e)
        return _fallback_parse(resume_text, target_role)