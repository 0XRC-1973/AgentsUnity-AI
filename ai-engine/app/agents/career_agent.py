def run_career_agent(target_role: str, ats_score: int, readiness_score: int, missing_skills: list) -> dict:
    return {
        "current_track": target_role,
        "readiness_index": readiness_score,
        "milestones": [
            {"horizon": "30 Days", "goal": f"Close priority gaps ({', '.join(missing_skills[:2]) or 'Cloud & Docker'}) and pass Assessment Agent."},
            {"horizon": "60 Days", "goal": "Deploy 2 end-to-end Agentic AI systems with CI/CD & Docker containers."},
            {"horizon": "90 Days", "goal": f"Target {target_role} roles with >85% semantic match and 80+ adaptive interview score."}
        ],
        "recommended_roles": [target_role, "AI Systems Engineer", "Backend GenAI Architect"]
    }