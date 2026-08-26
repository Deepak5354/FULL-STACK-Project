const { query } = require('../config/database');
const AppError = require('../utils/AppError');

async function listMembers(teamId) {
  const result = await query(
    `SELECT tm.id, u.name, u.email, tm.role, tm.status, tm.joined_at
     FROM team_members tm
     JOIN users u ON u.id = tm.user_id
     WHERE tm.team_id = $1 ORDER BY tm.joined_at`,
    [teamId]
  );

  return result.rows.map((m) => ({
    id: m.id,
    name: m.name,
    email: m.email,
    role: m.role.toLowerCase(),
    status: m.status,
    joinedAt: m.joined_at,
  }));
}

async function inviteMember(teamId, { name, email, role }) {
  const existingUser = await query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);

  let userId;
  if (existingUser.rowCount > 0) {
    userId = existingUser.rows[0].id;
    const memberCheck = await query(
      'SELECT id FROM team_members WHERE team_id = $1 AND user_id = $2',
      [teamId, userId]
    );
    if (memberCheck.rowCount > 0) throw AppError.conflict('User is already a team member');
  } else {
    const { hashPassword } = require('../utils/password');
    const tempHash = await hashPassword(Math.random().toString(36));
    const newUser = await query(
      `INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id`,
      [name, email.toLowerCase(), tempHash, role?.toUpperCase() || 'DEVELOPER']
    );
    userId = newUser.rows[0].id;
  }

  const result = await query(
    `INSERT INTO team_members (team_id, user_id, role, status)
     VALUES ($1, $2, $3, 'pending') RETURNING id, joined_at`,
    [teamId, userId, (role || 'developer').toUpperCase()]
  );

  return {
    id: result.rows[0].id,
    name,
    email,
    role: (role || 'developer').toLowerCase(),
    status: 'pending',
    joinedAt: result.rows[0].joined_at,
  };
}

module.exports = { listMembers, inviteMember };
