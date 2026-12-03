const pool = require('../config/database');

// PUT /api/profile
const updateProfile = async (req, res) => {
  const {
    full_name,
    target_role,
    experience_years,
    education,
    bio,
    github_url,
    linkedin_url,
  } = req.body;

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    if (full_name && full_name.trim()) {
      await client.query(
        'UPDATE users SET full_name = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        [full_name.trim(), req.user.id]
      );
    }

    await client.query(
      `UPDATE user_profiles
       SET target_role = COALESCE($1, target_role),
           experience_years = COALESCE($2, experience_years),
           education = COALESCE($3, education),
           bio = COALESCE($4, bio),
           github_url = COALESCE($5, github_url),
           linkedin_url = COALESCE($6, linkedin_url),
           updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $7`,
      [
        target_role,
        experience_years !== '' && experience_years !== undefined ? Number(experience_years) : null,
        education,
        bio,
        github_url,
        linkedin_url,
        req.user.id,
      ]
    );

    await client.query('COMMIT');

    const updated = await pool.query(
      `SELECT u.id, u.full_name, u.email, u.role, u.created_at,
              p.target_role, p.experience_years, p.education, p.bio,
              p.github_url, p.linkedin_url, p.readiness_score, p.avatar_url
       FROM users u
       LEFT JOIN user_profiles p ON u.id = p.user_id
       WHERE u.id = $1`,
      [req.user.id]
    );

    return res.status(200).json({
      message: 'Profile updated successfully',
      user: updated.rows[0],
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Update profile error:', error);
    return res.status(500).json({ message: 'Failed to update profile' });
  } finally {
    client.release();
  }
};

// POST /api/profile/avatar
const uploadAvatar = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Please select an image file' });
  }

  const avatarUrl = `/uploads/avatars/${req.file.filename}`;

  try {
    await pool.query(
      `UPDATE user_profiles SET avatar_url = $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2`,
      [avatarUrl, req.user.id]
    );

    return res.status(200).json({
      message: 'Profile photo updated',
      avatar_url: avatarUrl,
    });
  } catch (error) {
    console.error('Avatar upload error:', error);
    return res.status(500).json({ message: 'Failed to upload avatar' });
  }
};

module.exports = { updateProfile, uploadAvatar };