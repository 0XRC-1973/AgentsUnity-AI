def match_jobs(user_skills: list, target_role: str) -> list:
    user_set = {s.lower() for s in user_skills}
    sample_jobs = [
        {
            "id": "job-101",
            "title": "Full Stack AI Engineer",
            "company": "NeuralStack Systems",
            "location": "Bengaluru / Remote",
            "salary": "₹14 - 22 LPA",
            "required_skills": ["Python", "React", "Node.js", "FastAPI", "PostgreSQL", "LangChain", "Docker", "AWS"]
        },
        {
            "id": "job-102",
            "title": "Backend & GenAI Developer",
            "company": "SynthFlow Labs",
            "location": "Noida / Hybrid",
            "salary": "₹12 - 18 LPA",
            "required_skills": ["Python", "FastAPI", "PostgreSQL", "RAG", "LangChain", "Git", "Kubernetes"]
        },
        {
            "id": "job-103",
            "title": "MERN + AI Product Engineer",
            "company": "VelocityAI Tech",
            "location": "Gurugram / Hybrid",
            "salary": "₹10 - 16 LPA",
            "required_skills": ["JavaScript", "React", "Node.js", "MongoDB", "Docker", "System Design", "CI/CD"]
        }
    ]

    results = []
    for job in sample_jobs:
        req = job["required_skills"]
        matched = [s for s in req if s.lower() in user_set]
        missing = [s for s in req if s.lower() not in user_set]
        score = int((len(matched) / len(req)) * 100)
        results.append({
            **job,
            "match_score": score,
            "matched_skills": matched,
            "missing_skills": missing
        })

    return sorted(results, key=lambda x: x["match_score"], reverse=True)