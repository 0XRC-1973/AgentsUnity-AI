const express = require('express');
const axios = require('axios');
const router = express.Router();
const pool = require('../config/database');
const { protect } = require('../middleware/auth.middleware');

const AI_URL = process.env.AI_ENGINE_URL || 'http://127.0.0.1:8000';

// Helper to load user's latest context from PostgreSQL
async function getUserContext(userId) {
  const profile = await pool.query('SELECT target_role, readiness_score FROM user_profiles WHERE user_id = $1', [userId]);
  const resume = await pool.query('SELECT ats_score, parsed_summary FROM resumes WHERE user_id = $1 ORDER BY uploaded_at DESC LIMIT 1', [userId]);
  const skillsRes = await pool.query(
    `SELECT s.name FROM user_skills us JOIN skills s ON us.skill_id = s.id WHERE us.user_id = $1`,
    [userId]
  );

  return {
    target_role: profile.rows[0]?.target_role || 'Full Stack AI Engineer',
    readiness_score: profile.rows[0]?.readiness_score || 0,
    ats_score: resume.rows[0]?.ats_score || 0,
    parsed_summary: resume.rows[0]?.parsed_summary || null,
    skills: skillsRes.rows.map((r) => r.name),
  };
}

// GET /api/agents/overview (Syncs Command Center KPIs)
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

// POST /api/agents/interview
router.post('/interview', protect, async (req, res) => {
  try {
    const ctx = await getUserContext(req.user.id);
    const { data } = await axios.post(`${AI_URL}/api/ai/interview`, {
      target_role: ctx.target_role,
      difficulty: req.body.difficulty || 'Medium',
      previous_question: req.body.previous_question || '',
      user_answer: req.body.user_answer || '',
    });
    res.json(data);
  } catch (err) {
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