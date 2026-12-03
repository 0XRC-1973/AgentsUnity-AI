from typing import TypedDict, List
from langgraph.graph import StateGraph, END
from app.agents.resume_agent import run_resume_agent
from app.agents.evaluation_agent import run_evaluation_agent
from app.agents.learning_agent import run_learning_agent

class CareerPipelineState(TypedDict):
    resume_text: str
    target_role: str
    ats_score: int
    extracted_skills: List[str]
    missing_skills: List[str]
    summary: str
    readiness_score: int
    skill_gaps: list
    roadmap: list

def node_resume(state: CareerPipelineState):
    res = run_resume_agent(state["resume_text"], state["target_role"])
    return {
        "ats_score": res["ats_score"],
        "extracted_skills": res["extracted_skills"],
        "missing_skills": res["missing_skills"],
        "summary": res["summary"]
    }

def node_evaluate(state: CareerPipelineState):
    ev = run_evaluation_agent(state["extracted_skills"], state["missing_skills"], state["ats_score"])
    return {
        "readiness_score": ev["readiness_score"],
        "skill_gaps": ev["skill_gaps"]
    }

def node_learn(state: CareerPipelineState):
    rm = run_learning_agent(state["missing_skills"], state["target_role"])
    return {"roadmap": rm}

workflow = StateGraph(CareerPipelineState)
workflow.add_node("resume_agent", node_resume)
workflow.add_node("evaluation_agent", node_evaluate)
workflow.add_node("learning_agent", node_learn)

workflow.set_entry_point("resume_agent")
workflow.add_edge("resume_agent", "evaluation_agent")
workflow.add_edge("evaluation_agent", "learning_agent")
workflow.add_edge("learning_agent", END)

career_orchestrator = workflow.compile()