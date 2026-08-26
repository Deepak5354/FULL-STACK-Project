const AppError = require('../utils/AppError');

const ROLE_HIERARCHY = {
  VIEWER: 1,
  DEVELOPER: 2,
  ADMIN: 3,
  OWNER: 4,
};

function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(AppError.unauthorized());
    }

    const userLevel = ROLE_HIERARCHY[req.user.role?.toUpperCase()] || 0;
    const minRequired = Math.min(
      ...allowedRoles.map((r) => ROLE_HIERARCHY[r.toUpperCase()] || 99)
    );

    if (userLevel < minRequired) {
      return next(AppError.forbidden('Insufficient permissions'));
    }

    next();
  };
}

const requireViewer = authorize('VIEWER', 'DEVELOPER', 'ADMIN', 'OWNER');
const requireDeveloper = authorize('DEVELOPER', 'ADMIN', 'OWNER');
const requireAdmin = authorize('ADMIN', 'OWNER');
const requireOwner = authorize('OWNER');

module.exports = {
  authorize,
  requireViewer,
  requireDeveloper,
  requireAdmin,
  requireOwner,
};
