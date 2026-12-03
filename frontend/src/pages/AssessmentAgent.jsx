import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';

export default function AssessmentAgent() {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    api.get('/agents/assessment').then(({ data }) => setQuestions(data.questions || []));
  }, []);

  const score = questions.reduce((acc, q) => (answers[q.id] === q.answer ? acc + 1 : acc), 0);

  return (
    <div className="d-flex">
      <Sidebar />
      <main className="flex-grow-1 p-4">
        <h4 className="fw-bold mb-1">Assessment Agent — Skill Verification</h4>
        <p className="text-secondary small mb-4">Prove your extracted skills with adaptive technical checks.</p>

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
          <button onClick={() => setSubmitted(true)} className="btn btn-info fw-semibold">
            Submit Assessment
          </button>
        )}

        {submitted && (
          <div className="alert alert-success mt-3">
            Verification Score: <strong>{score} / {questions.length}</strong> ({Math.round((score / questions.length) * 100)}%)
          </div>
        )}
      </main>
    </div>
  );
}