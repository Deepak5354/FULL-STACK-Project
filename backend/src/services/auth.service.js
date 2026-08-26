const { query, withTransaction } = require('../config/database');
const { hashPassword, comparePassword } = require('../utils/password');
const { signToken } = require('../utils/jwt');
const AppError = require('../utils/AppError');

async function register({ name, email, password }) {
  const existing = await query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
  if (existing.rowCount > 0) {
    throw AppError.conflict('Email already registered');
  }

  const passwordHash = await hashPassword(password);

  return withTransaction(async (client) => {
    const userResult = await client.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, 'OWNER') RETURNING id, name, email, role, created_at`,
      [name, email.toLowerCase(), passwordHash]
    );
    const user = userResult.rows[0];

    const teamResult = await client.query(
      `INSERT INTO teams (name, owner_id) VALUES ($1, $2) RETURNING id, name`,
      [`${name}'s Team`, user.id]
    );
    const team = teamResult.rows[0];

    await client.query(
      `INSERT INTO team_members (team_id, user_id, role, status)
       VALUES ($1, $2, 'OWNER', 'active')`,
      [team.id, user.id]
    );

    const token = signToken({ userId: user.id, teamId: team.id });

    return {
      user: { id: user.id, name: user.name, email: user.email, role: 'OWNER' },
      team: { id: team.id, name: team.name },
      token,
    };
  });
}

async function login({ email, password }) {
  const result = await query(
    `SELECT u.id, u.name, u.email, u.password_hash, tm.team_id, tm.role AS team_role
     FROM users u
     JOIN team_members tm ON tm.user_id = u.id AND tm.status = 'active'
     WHERE u.email = $1 LIMIT 1`,
    [email.toLowerCase()]
  );

  if (result.rowCount === 0) {
    throw AppError.unauthorized('Invalid email or password');
  }

  const user = result.rows[0];
  const valid = await comparePassword(password, user.password_hash);
  if (!valid) {
    throw AppError.unauthorized('Invalid email or password');
  }

  const token = signToken({ userId: user.id, teamId: user.team_id });

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.team_role,
    },
    teamId: user.team_id,
    token,
  };
}

async function getProfile(userId) {
  const result = await query(
    `SELECT u.id, u.name, u.email, tm.role, tm.team_id
     FROM users u
     JOIN team_members tm ON tm.user_id = u.id
     WHERE u.id = $1`,
    [userId]
  );
  if (result.rowCount === 0) throw AppError.notFound('User not found');
  return result.rows[0];
}

module.exports = { register, login, getProfile };
