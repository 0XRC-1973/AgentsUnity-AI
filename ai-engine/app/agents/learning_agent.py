def run_learning_agent(missing_skills: list, target_role: str) -> list:
    roadmap = []
    for idx, skill in enumerate(missing_skills, start=1):
        roadmap.append({
            "step": idx,
            "topic": f"Master {skill} for {target_role}",
            "duration": f"Week {idx}",
            "action_item": f"Build a hands-on mini-module integrating {skill} and pass the Assessment Agent check."
        })
    return roadmap