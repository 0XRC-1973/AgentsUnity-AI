const express = require('express');
const axios = require('axios');
const router = express.Router();
const pool = require('../config/database');
const { protect } = require('../middleware/auth.middleware');

const AI_URL = process.env.AI_ENGINE_URL || 'http://127.0.0.1:8000';

async function getUserContext(userId) {
  const profile = await pool.query('SELECT target_role, readiness_score FROM user_profiles WHERE user_id = $1', [userId]);
  const resume = await pool.query('SELECT ats_score, parsed_summary FROM resumes WHERE user_id = $1 ORDER BY uploaded_at DESC LIMIT 1', [userId]);
  const skillsRes = await pool.query(
    `SELECT s.name, us.proficiency FROM user_skills us JOIN skills s ON us.skill_id = s.id WHERE us.user_id = $1`,
    [userId]
  );

  return {
    target_role: profile.rows[0]?.target_role || 'Full Stack AI Engineer',
    readiness_score: profile.rows[0]?.readiness_score || 0,
    ats_score: resume.rows[0]?.ats_score || 0,
    parsed_summary: resume.rows[0]?.parsed_summary || null,
    skills: skillsRes.rows.map((r) => r.name),
    skill_details: skillsRes.rows,
  };
}

// Recalculate Career Readiness dynamically across Resume + Assessments + Interviews
async function recalculateReadiness(userId) {
  const resumeRes = await pool.query('SELECT ats_score FROM resumes WHERE user_id = $1 ORDER BY uploaded_at DESC LIMIT 1', [userId]);
  const assessRes = await pool.query('SELECT COALESCE(AVG(percentage), 0) AS avg_assess FROM assessment_results WHERE user_id = $1', [userId]);
  const intRes = await pool.query('SELECT COALESCE(AVG(score), 0) AS avg_int FROM interviews WHERE user_id = $1 AND score > 0', [userId]);

  const ats = Number(resumeRes.rows[0]?.ats_score || 0);
  const assess = Number(assessRes.rows[0]?.avg_assess || 0);
  const interview = Number(intRes.rows[0]?.avg_int || 0);

  // Weighted readiness formula
  const newReadiness = Math.min(100, Math.round(ats * 0.5 + assess * 0.25 + interview * 0.25));

  await pool.query(
    `UPDATE user_profiles SET readiness_score = $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2`,
    [newReadiness, userId]
  );
  return newReadiness;
}

// GET /api/agents/overview
router.get('/overview', protect, async (req, res) => {
  try {
    const ctx = await getUserContext(req.user.id);
    res.json(ctx);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch overview' });
  }
});

// GET /api/agents/assessment
router.get('/assessment', protect, async (req, res) => {
  try {
    const ctx = await getUserContext(req.user.id);
    const { data } = await axios.post(`${AI_URL}/api/ai/assessment`, {
      skills: ctx.skills,
      target_role: ctx.target_role,
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Assessment Agent error' });
  }
});

// POST /api/agents/assessment/submit (Continuous Feedback Loop)
router.post('/assessment/submit', protect, async (req, res) => {
  const { score, total_questions, tested_skills = [] } = req.body;
  const percentage = total_questions > 0 ? Math.round((score / total_questions) * 100) : 0;

  try {
    await pool.query(
      `INSERT INTO assessment_results (user_id, score, total_questions, percentage, tested_skills)
       VALUES ($1, $2, $3, $4, $5)`,
      [req.user.id, score, total_questions, percentage, JSON.stringify(tested_skills)]
    );

    // Boost verified skill proficiency if passed (>= 65%)
    if (percentage >= 65 && tested_skills.length > 0) {
      for (const skillName of tested_skills) {
        const skillRow = await pool.query(
          `INSERT INTO skills (name, category) VALUES ($1, 'Technical')
           ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name RETURNING id`,
          [skillName]
        );
        await pool.query(
          `INSERT INTO user_skills (user_id, skill_id, proficiency, verified)
           VALUES ($1, $2, 92, TRUE)
           ON CONFLICT (user_id, skill_id) DO UPDATE SET proficiency = 92, verified = TRUE`,
          [req.user.id, skillRow.rows[0].id]
        );
      }
    }

    const updatedReadiness = await recalculateReadiness(req.user.id);
    res.json({
      message: 'Assessment persisted & profile updated',
      percentage,
      readiness_score: updatedReadiness,
    });
  } catch (err) {
    console.error('Assessment submit error:', err);
    res.status(500).json({ message: 'Failed to save assessment results' });
  }
});

// GET /api/agents/jobs
router.get('/jobs', protect, async (req, res) => {
  try {
    const ctx = await getUserContext(req.user.id);
    const { data } = await axios.post(`${AI_URL}/api/ai/job-match`, {
      skills: ctx.skills,
      target_role: ctx.target_role,
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Job Matching Agent error' });
  }
});

// POST /api/agents/interview (Persists session & updates readiness)
router.post('/interview', protect, async (req, res) => {
  const { difficulty = 'Medium', previous_question = '', user_answer = '' } = req.body;
  try {
    const ctx = await getUserContext(req.user.id);
    const { data } = await axios.post(`${AI_URL}/api/ai/interview`, {
      target_role: ctx.target_role,
      difficulty,
      previous_question,
      user_answer,
    });

    if (previous_question && user_answer) {
      await pool.query(
        `INSERT INTO interviews (user_id, difficulty, question, answer, score, feedback)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [req.user.id, data.difficulty, previous_question, user_answer, data.score || 0, data.feedback]
      );
      data.readiness_score = await recalculateReadiness(req.user.id);
    }

    res.json(data);
  } catch (err) {
    console.error('Interview error:', err);
    res.status(500).json({ message: 'Interview Agent error' });
  }
});

// GET /api/agents/career
router.get('/career', protect, async (req, res) => {
  try {
    const ctx = await getUserContext(req.user.id);
    const { data } = await axios.post(`${AI_URL}/api/ai/career-plan`, {
      target_role: ctx.target_role,
      ats_score: ctx.ats_score,
      readiness_score: ctx.readiness_score,
      missing_skills: ctx.parsed_summary?.missing_skills || [],
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Career Agent error' });
  }
});

module.exports = router;