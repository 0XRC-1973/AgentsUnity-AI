import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';

export default function ResumeAgent() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/resume/latest')
      .then(({ data }) => {
        if (data.resume?.parsed_summary) {
          setAnalysis(data.resume.parsed_summary);
        }
      })
      .catch(() => {});
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setError('');
    const formData = new FormData();
    formData.append('resume', file);

    try {
      const { data } = await api.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setAnalysis(data.analysis);
    } catch (err) {
      setError(err.response?.data?.message || 'Error analyzing resume');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex">
      <Sidebar />
      <main className="flex-grow-1 p-4">
        <h4 className="fw-bold mb-1">Resume & Evaluation Intelligence</h4>
        <p className="text-secondary small mb-4">
          Upload your PDF resume — LangGraph Orchestrator will trigger Resume Agent, Evaluation Agent & Learning Agent.
        </p>

        <div className="au-card p-4 mb-4">
          <form onSubmit={handleUpload} className="row g-3 align-items-center">
            <div className="col-md-8">
              <input
                type="file"
                accept=".pdf"
                className="form-control au-input"
                onChange={(e) => setFile(e.target.files[0])}
                required
              />
            </div>
            <div className="col-md-4">
              <button type="submit" className="btn btn-info w-100 fw-semibold" disabled={loading}>
                {loading ? 'Orchestrating Agents...' : 'Analyze with AI Agents'}
              </button>
            </div>
          </form>
          {error && <div className="alert alert-danger mt-3 py-2 small mb-0">{error}</div>}
        </div>

        {analysis && (
          <div className="row g-4">
            <div className="col-md-4">
              <div className="au-card p-4 text-center h-100">
                <div className="text-secondary small">ATS Match Score</div>
                <h1 className="display-4 fw-bold text-info my-2">{analysis.ats_score}%</h1>
                <div className="text-secondary small">
                  Career Readiness: <span className="text-success fw-bold">{analysis.readiness_score}%</span>
                </div>
              </div>
            </div>

            <div className="col-md-8">
              <div className="au-card p-4 h-100">
                <h6 className="fw-bold text-info mb-2">AI Executive Summary</h6>
                <p className="small text-light">{analysis.summary}</p>

                <div className="mb-3">
                  <div className="small text-secondary mb-1">Verified Skills Extracted:</div>
                  <div className="d-flex flex-wrap gap-2">
                    {analysis.extracted_skills?.map((s) => (
                      <span key={s} className="badge bg-success bg-opacity-10 text-success px-3 py-2">{s}</span>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="small text-secondary mb-1">Priority Skill Gaps:</div>
                  <div className="d-flex flex-wrap gap-2">
                    {analysis.missing_skills?.map((s) => (
                      <span key={s} className="badge bg-warning bg-opacity-10 text-warning px-3 py-2">{s}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12">
              <div className="au-card p-4">
                <h6 className="fw-bold text-info mb-3">Generated Learning Roadmap</h6>
                <div className="row g-3">
                  {analysis.roadmap?.map((item) => (
                    <div key={item.step} className="col-md-6">
                      <div className="p-3 rounded border border-secondary border-opacity-25 bg-dark">
                        <div className="d-flex justify-content-between small text-info fw-semibold mb-1">
                          <span>Step {item.step}: {item.topic}</span>
                          <span>{item.duration}</span>
                        </div>
                        <p className="small text-secondary mb-0">{item.action_item}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}