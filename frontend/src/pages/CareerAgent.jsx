import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';

export default function CareerAgent() {
  const [plan, setPlan] = useState(null);

  useEffect(() => {
    api.get('/agents/career').then(({ data }) => setPlan(data));
  }, []);

  return (
    <div className="d-flex">
      <Sidebar />
      <main className="flex-grow-1 p-4">
        <h4 className="fw-bold mb-1">Career Agent — Autonomous Trajectory</h4>
        <p className="text-secondary small mb-4">30-60-90 day career execution roadmap.</p>
        {plan && (
          <div className="row g-3">
            {plan.milestones.map((m) => (
              <div key={m.horizon} className="col-md-4">
                <div className="au-card p-4 h-100">
                  <span className="badge bg-info bg-opacity-10 text-info mb-2">{m.horizon}</span>
                  <p className="small text-light mb-0">{m.goal}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}