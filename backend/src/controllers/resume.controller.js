const fs = require('fs');
const axios = require('axios');
const FormData = require('form-data');
const pool = require('../config/database');

// POST /api/resume/upload
const uploadAndAnalyzeResume = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Please upload a PDF resume' });
  }

  const client = await pool.connect();

  try {
    const profileRes = await client.query(
      'SELECT target_role FROM user_profiles WHERE user_id = $1',
      [req.user.id]
    );
    const targetRole = profileRes.rows[0]?.target_role || 'Full Stack AI Engineer';

    // Forward PDF to Python FastAPI LangGraph Orchestrator
    const formData = new FormData();
    formData.append('file', fs.createReadStream(req.file.path), req.file.originalname);
    formData.append('target_role', targetRole);

    const aiResponse = await axios.post(
      `${process.env.AI_ENGINE_URL || 'http://127.0.0.1:8000'}/api/ai/analyze-resume`,
      formData,
      { headers: formData.getHeaders() }
    );

    const analysis = aiResponse.data;

    await client.query('BEGIN');

    // 1. Save Resume & ATS Score
    await client.query(
      `INSERT INTO resumes (user_id, file_name, file_path, ats_score, parsed_summary)
       VALUES ($1, $2, $3, $4, $5)`,
      [req.user.id, req.file.originalname, req.file.path, analysis.ats_score, JSON.stringify(analysis)]
    );

    // 2. Update User Readiness Score
    await client.query(
      `UPDATE user_profiles SET readiness_score = $1, updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $2`,
      [analysis.readiness_score, req.user.id]
    );

    // 3. Save Extracted Skills
    for (const skillName of analysis.extracted_skills) {
      const skillInsert = await client.query(
        `INSERT INTO skills (name, category) VALUES ($1, 'Technical')
         ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name RETURNING id`,
        [skillName]
      );
      const skillId = skillInsert.rows[0].id;

      await client.query(
        `INSERT INTO user_skills (user_id, skill_id, proficiency, verified)
         VALUES ($1, $2, 75, TRUE)
         ON CONFLICT (user_id, skill_id) DO UPDATE SET proficiency = 75, verified = TRUE`,
        [req.user.id, skillId]
      );
    }

    // 4. Save Generated Learning Roadmap
    await client.query(
      `INSERT INTO learning_roadmaps (user_id, target_role, roadmap_data)
       VALUES ($1, $2, $3)`,
      [req.user.id, targetRole, JSON.stringify(analysis.roadmap)]
    );

    await client.query('COMMIT');

    return res.status(200).json({
      message: 'Resume analyzed by AGENTSUNITY Orchestrator',
      analysis,
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Resume analysis error:', error.response?.data || error.message);
    return res.status(500).json({
      message: error.response?.data?.detail || 'Failed to analyze resume via AI Engine',
    });
  } finally {
    client.release();
  }
};

// GET /api/resume/latest
const getLatestAnalysis = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, file_name, ats_score, parsed_summary, uploaded_at
       FROM resumes WHERE user_id = $1 ORDER BY uploaded_at DESC LIMIT 1`,
      [req.user.id]
    );
    return res.status(200).json({ resume: result.rows[0] || null });
  } catch (error) {
    console.error('Fetch latest resume error:', error);
    return res.status(500).json({ message: 'Failed to load resume data' });
  }
};

module.exports = { uploadAndAnalyzeResume, getLatestAnalysis };