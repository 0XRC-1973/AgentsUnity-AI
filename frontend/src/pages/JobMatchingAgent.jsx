import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';

export default function JobMatchingAgent() {
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    api.get('/agents/jobs').then(({ data }) => setJobs(data.jobs || []));
  }, []);

  return (
    <div className="d-flex">
      <Sidebar />
      <main className="flex-grow-1 p-4">
        <h4 className="fw-bold mb-1">Semantic Job Matching Engine</h4>
        <p className="text-secondary small mb-4">Precision skill alignment & vector cosine similarity across target roles.</p>
        <div className="row g-3">
          {jobs.map((job) => (
            <div key={job.id} className="col-md-12">
              <div className="au-card p-4">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <h5 className="fw-bold text-light mb-1">{job.title}</h5>
                    <p className="text-secondary small mb-2">{job.company} • {job.location} • {job.salary}</p>
                  </div>
                  <div className="text-end">
                    <h3 className="fw-bold text-info mb-0">{job.match_score}%</h3>
                    <span className="small text-secondary d-block">Hybrid Match</span>
                    <div className="small text-info">Vector Cosine: {job.semantic_similarity}%</div>
                  </div>
                </div>
                <div className="mt-2 d-flex flex-wrap gap-2">
                  {job.matched_skills.map((s) => (
                    <span key={s} className="badge bg-success bg-opacity-10 text-success">{s} ✓</span>
                  ))}
                  {job.missing_skills.map((s) => (
                    <span key={s} className="badge bg-warning bg-opacity-10 text-warning">Gap: {s}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}