import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';

export default function InterviewAgent() {
  const [state, setState] = useState({ difficulty: 'Medium', next_question: '', feedback: '', score: 0 });
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchNext = async (prevQ = '', userAns = '') => {
    setLoading(true);
    try {
      const { data } = await api.post('/agents/interview', {
        difficulty: state.difficulty,
        previous_question: prevQ,
        user_answer: userAns,
      });
      setState(data);
      setAnswer('');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNext();
  }, []);

  return (
    <div className="d-flex">
      <Sidebar />
      <main className="flex-grow-1 p-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h4 className="fw-bold mb-1">Dynamic Pressure: Adaptive AI Interview</h4>
            <p className="text-secondary small mb-0">Difficulty adapts in real time based on response depth.</p>
          </div>
          <span className="badge bg-info text-dark px-3 py-2">Current Level: {state.difficulty}</span>
        </div>

        {state.feedback && (
          <div className="au-card p-3 mb-3 border-info">
            <div className="small text-info fw-semibold">Last Response Evaluation (Score: {state.score}/100)</div>
            <div className="small text-light mt-1">{state.feedback}</div>
          </div>
        )}

        <div className="au-card p-4">
          <div className="small text-secondary mb-2">AI Interviewer Question:</div>
          <h6 className="fw-semibold text-light mb-3">{state.next_question}</h6>
          <textarea
            rows="4"
            className="form-control au-input mb-3"
            placeholder="Write your architectural / technical answer here..."
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
          />
          <button
            onClick={() => fetchNext(state.next_question, answer)}
            className="btn btn-info fw-semibold"
            disabled={loading || !answer.trim()}
          >
            {loading ? 'Evaluating Response...' : 'Submit Answer & Adapt Next Question'}
          </button>
        </div>
      </main>
    </div>
  );
}