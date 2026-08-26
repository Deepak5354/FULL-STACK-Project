const AppError = require('../utils/AppError');

function validateBody(rules) {
  return (req, _res, next) => {
    const errors = [];

    for (const [field, rule] of Object.entries(rules)) {
      const value = req.body[field];

      if (rule.required && (value === undefined || value === null || value === '')) {
        errors.push({ field, message: `${field} is required` });
        continue;
      }

      if (value !== undefined && value !== null && value !== '') {
        if (rule.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          errors.push({ field, message: 'Invalid email address' });
        }
        if (rule.minLength && String(value).length < rule.minLength) {
          errors.push({ field, message: `${field} must be at least ${rule.minLength} characters` });
        }
        if (rule.enum && !rule.enum.includes(value)) {
          errors.push({ field, message: `${field} must be one of: ${rule.enum.join(', ')}` });
        }
        if (rule.type === 'url' && !/^https?:\/\/.+/.test(value)) {
          errors.push({ field, message: `${field} must be a valid URL` });
        }
      }
    }

    if (errors.length) {
      return next(AppError.unprocessable('Validation failed', errors));
    }

    next();
  };
}

module.exports = { validateBody };
