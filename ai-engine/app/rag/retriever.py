import numpy as np
from sentence_transformers import SentenceTransformer

_model = None

def get_embedder():
    global _model
    if _model is None:
        _model = SentenceTransformer("all-MiniLM-L6-v2")
    return _model

def cosine_similarity(vec_a: np.ndarray, vec_b: np.ndarray) -> float:
    denom = np.linalg.norm(vec_a) * np.linalg.norm(vec_b)
    if denom == 0:
        return 0.0
    return float(np.dot(vec_a, vec_b) / denom)

def semantic_rank_jobs(user_skills: list, target_role: str, jobs: list) -> list:
    embedder = get_embedder()
    candidate_text = f"Target Role: {target_role}. Verified Technical Skills: {', '.join(user_skills)}"
    candidate_vec = embedder.encode(candidate_text)

    user_set = {s.lower() for s in user_skills}
    ranked = []

    for job in jobs:
        job_text = f"{job['title']} at {job['company']}. {job['description']} Required: {', '.join(job['required_skills'])}"
        job_vec = embedder.encode(job_text)

        sem_sim = cosine_similarity(candidate_vec, job_vec)
        sem_pct = max(0, min(100, int(round(sem_sim * 100))))

        req = job["required_skills"]
        matched = [s for s in req if s.lower() in user_set]
        missing = [s for s in req if s.lower() not in user_set]
        skill_pct = int((len(matched) / len(req)) * 100) if req else 0

        # Hybrid RAG Score: 60% Vector Cosine Similarity + 40% Exact Skill Coverage
        final_score = int(round(sem_pct * 0.6 + skill_pct * 0.4))

        ranked.append({
            **job,
            "match_score": final_score,
            "semantic_similarity": sem_pct,
            "matched_skills": matched,
            "missing_skills": missing
        })

    return sorted(ranked, key=lambda x: x["match_score"], reverse=True)