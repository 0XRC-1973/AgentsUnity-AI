import os, json
from langchain_google_genai import ChatGoogleGenerativeAI

def generate_assessment(skills: list, target_role: str) -> list:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key or api_key == "YOUR_GEMINI_API_KEY":
        return [
            {
                "id": 1,
                "skill": skills[0] if skills else "Python",
                "question": "Which FastAPI feature automatically validates incoming JSON request payloads using type hints?",
                "options": ["Pydantic BaseModel", "Jinja2 Templates", "SQLAlchemy Core", "Uvicorn Workers"],
                "answer": "Pydantic BaseModel"
            },
            {
                "id": 2,
                "skill": "PostgreSQL",
                "question": "Which PostgreSQL index type is best suited for JSONB containment (@>) queries?",
                "options": ["B-Tree", "GIN", "BRIN", "Hash"],
                "answer": "GIN"
            },
            {
                "id": 3,
                "skill": "System Design",
                "question": "In a multi-agent workflow, why use a central state orchestrator instead of unrestricted peer-to-peer agent calls?",
                "options": ["Prevents infinite loops & enforces deterministic state transitions", "Eliminates database usage", "Reduces frontend bundle size", "Replaces HTTP with FTP"],
                "answer": "Prevents infinite loops & enforces deterministic state transitions"
            }
        ]

    try:
        llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", google_api_key=api_key, temperature=0.3)
        prompt = f"""
        Generate 4 technical MCQ questions for {target_role} testing these skills: {', '.join(skills[:5])}.
        Return ONLY valid JSON array of objects with keys: "id" (int), "skill" (str), "question" (str), "options" (list of 4 strings), "answer" (exact matching string from options).
        """
        res = llm.invoke(prompt)
        raw = res.content.strip().removeprefix("```json").removesuffix("```").strip()
        return json.loads(raw)
    except Exception:
        return generate_assessment([], target_role)