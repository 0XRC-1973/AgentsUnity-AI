import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';

export default function LearningAgent() {
  const [roadmap, setRoadmap] = useState([]);
  const [completed, setCompleted] = useState({});

  useEffect(() => {
    api.get('/resume/latest').then(({ data }) => {
      setRoadmap(data.resume?.parsed_summary?.roadmap || []);
    });
  }, []);

  const toggle = (step) => setCompleted((prev) => ({ ...prev, [step]: !prev[step] }));

  return (
    <div className="d-flex">
      <Sidebar />
      <main className="flex-grow-1 p-4">
        <h4 className="fw-bold mb-1">Learning Agent — Personalized Roadmap</h4>
        <p className="text-secondary small mb-4">Curated modules generated from your Evaluation Agent skill gaps.</p>
        <div className="row g-3">
          {roadmap.map((item) => (
            <div key={item.step} className="col-md-6">
              <div className="au-card p-4 h-100 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex justify-content-between small text-info fw-semibold mb-2">
                    <span>Week {item.step}</span>
                    <span>{item.duration}</span>
                  </div>
                  <h6 className="fw-bold text-light">{item.topic}</h6>
                  <p className="small text-secondary">{item.action_item}</p>
                </div>
                <button
                  onClick={() => toggle(item.step)}
                  className={`btn btn-sm ${completed[item.step] ? 'btn-success' : 'btn-outline-info'}`}
                >
                  {completed[item.step] ? 'Completed ✓' : 'Mark Module Complete'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}