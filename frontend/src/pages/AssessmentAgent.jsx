import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';

export default function AssessmentAgent() {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/agents/assessment').then(({ data }) => setQuestions(data.questions || []));
  }, []);

  const handleSubmit = async () => {
    setSubmitting(true);
    const score = questions.reduce((acc, q) => (answers[q.id] === q.answer ? acc + 1 : acc), 0);
    const testedSkills = [...new Set(questions.map((q) => q.skill))];

    try {
      const { data } = await api.post('/agents/assessment/submit', {
        score,
        total_questions: questions.length,
        tested_skills: testedSkills,
      });
      setResult({ score, total: questions.length, ...data });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="d-flex">
      <Sidebar />
      <main className="flex-grow-1 p-4">
        <h4 className="fw-bold mb-1">Assessment Agent — Skill Verification</h4>
        <p className="text-secondary small mb-4">
          Prove your extracted skills — passing boosts skill proficiency & updates Career Readiness in PostgreSQL.
        </p>

        {questions.map((q) => (
          <div key={q.id} className="au-card p-4 mb-3">
            <span className="badge bg-info bg-opacity-10 text-info mb-2">{q.skill}</span>
            <h6 className="fw-semibold mb-3">{q.id}. {q.question}</h6>
            <div className="d-flex flex-column gap-2">
              {q.options.map((opt) => (
                <label key={opt} className="p-2 rounded border border-secondary border-opacity-25 d-flex align-items-center gap-2" style={{ cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name={`q-${q.id}`}
                    checked={answers[q.id] === opt}
                    onChange={() => setAnswers({ ...answers, [q.id]: opt })}
                  />
                  <span className="small">{opt}</span>
                </label>
              ))}
            </div>
          </div>
        ))}

        {questions.length > 0 && (
          <button onClick={handleSubmit} className="btn btn-info fw-semibold" disabled={submitting}>
            {submitting ? 'Persisting Results...' : 'Submit & Update Readiness'}
          </button>
        )}

        {result && (
          <div className="alert alert-success mt-3">
            Verification Score: <strong>{result.score} / {result.total} ({result.percentage}%)</strong> — Updated Career Readiness: <strong>{result.readiness_score}%</strong>
          </div>
        )}
      </main>
    </div>
  );
}