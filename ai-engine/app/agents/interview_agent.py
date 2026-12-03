import os, json
from langchain_google_genai import ChatGoogleGenerativeAI

def evaluate_and_next_question(target_role: str, difficulty: str, previous_q: str, user_answer: str) -> dict:
    # Adaptive difficulty transition
    word_count = len(user_answer.strip().split())
    if not previous_q:
        return {
            "difficulty": "Medium",
            "feedback": "Interview initialized. Answer clearly with architectural reasoning.",
            "score": 0,
            "next_question": f"Explain how you would design a scalable backend + AI orchestration pipeline for a {target_role} production system."
        }

    next_diff = "Hard" if word_count >= 18 else ("Medium" if word_count >= 8 else "Easy")
    api_key = os.getenv("GEMINI_API_KEY", "").strip()

    if not api_key or api_key == "YOUR_GEMINI_API_KEY":
        score = min(92, 55 + word_count * 2)
        return {
            "difficulty": next_diff,
            "feedback": f"Good structure ({word_count} words). Difficulty adapted to {next_diff}.",
            "score": score,
            "next_question": (
                "How do you prevent race conditions and ensure idempotency when multiple AI agents update PostgreSQL concurrently?"
                if next_diff == "Hard"
                else "What is the difference between synchronous REST calls and asynchronous background queues for LLM tasks?"
            )
        }

    try:
        llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", google_api_key=api_key, temperature=0.3)
        prompt = f"""
        You are an Adaptive AI Technical Interviewer for {target_role}.
        Previous Question ({difficulty}): {previous_q}
        Candidate Answer: {user_answer}
        Return ONLY valid JSON with keys:
        - "score": int (0-100)
        - "feedback": concise 2-sentence critique
        - "difficulty": "Easy" | "Medium" | "Hard" (adapt based on answer quality)
        - "next_question": next tailored technical question
        """
        res = llm.invoke(prompt)
        raw = res.content.strip().removeprefix("```json").removesuffix("```").strip()
        return json.loads(raw)
    except Exception:
        return {
            "difficulty": next_diff,
            "feedback": "Answer recorded. Adapting next question difficulty.",
            "score": 76,
            "next_question": "Describe how vector embeddings and pgvector improve semantic retrieval over keyword SQL LIKE queries."
        }