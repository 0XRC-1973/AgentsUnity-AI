from app.rag.retriever import semantic_rank_jobs

def match_jobs(user_skills: list, target_role: str) -> list:
    sample_jobs = [
        {
            "id": "job-101",
            "title": "Full Stack AI Engineer",
            "company": "NeuralStack Systems",
            "location": "Bengaluru / Remote",
            "salary": "₹14 - 22 LPA",
            "description": "Build autonomous multi-agent workflows, FastAPI microservices, React dashboards, and PostgreSQL vector pipelines.",
            "required_skills": ["Python", "React", "Node.js", "FastAPI", "PostgreSQL", "LangChain", "Docker", "AWS"]
        },
        {
            "id": "job-102",
            "title": "Backend & GenAI Developer",
            "company": "SynthFlow Labs",
            "location": "Noida / Hybrid",
            "salary": "₹12 - 18 LPA",
            "description": "Design RAG retrieval pipelines, embeddings indexing, REST APIs, and scalable Python backends.",
            "required_skills": ["Python", "FastAPI", "PostgreSQL", "RAG", "LangChain", "Git", "Kubernetes"]
        },
        {
            "id": "job-103",
            "title": "MERN + AI Product Engineer",
            "company": "VelocityAI Tech",
            "location": "Gurugram / Hybrid",
            "salary": "₹10 - 16 LPA",
            "description": "Develop full-stack JavaScript applications integrating LLM APIs, cloud deployments, and distributed systems.",
            "required_skills": ["JavaScript", "React", "Node.js", "MongoDB", "Docker", "System Design", "CI/CD"]
        }
    ]
    return semantic_rank_jobs(user_skills, target_role, sample_jobs)