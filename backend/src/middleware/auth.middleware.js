const { verifyToken } = require('../utils/jwt');
const AppError = require('../utils/AppError');
const { query } = require('../config/database');

async function authenticate(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw AppError.unauthorized('Authentication required');
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    const userResult = await query(
      `SELECT u.id, u.name, u.email, u.role, tm.team_id, tm.role AS team_role
       FROM users u
       JOIN team_members tm ON tm.user_id = u.id
       WHERE u.id = $1 AND tm.status = 'active'
       LIMIT 1`,
      [decoded.userId]
    );

    if (userResult.rowCount === 0) {
      throw AppError.unauthorized('User not found or inactive');
    }

    const user = userResult.rows[0];
    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.team_role || user.role,
      teamId: user.team_id,
    };

    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return next(AppError.unauthorized('Invalid or expired token'));
    }
    next(err);
  }
}

module.exports = { authenticate };
