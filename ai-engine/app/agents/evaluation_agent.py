def run_evaluation_agent(extracted_skills: list, missing_skills: list, ats_score: int) -> dict:
    skill_gaps = []
    for idx, skill in enumerate(missing_skills):
        skill_gaps.append({
            "skill": skill,
            "current_level": 25 if idx % 2 == 0 else 35,
            "required_level": 80,
            "priority": "High" if idx < 2 else "Medium"
        })

    readiness_score = min(100, int((ats_score * 0.6) + (len(extracted_skills) * 4)))
    return {
        "readiness_score": readiness_score,
        "skill_gaps": skill_gaps
    }