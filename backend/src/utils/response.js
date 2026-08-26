/**
 * Consistent JSON response helpers for controllers.
 */
function sendSuccess(res, data = null, message = 'Success', statusCode = 200) {
  const body = { success: true, message };
  if (data !== null && data !== undefined) {
    body.data = data;
  }
  return res.status(statusCode).json(body);
}

function sendError(res, message, statusCode = 500, errors = null) {
  const body = { success: false, message };
  if (errors) {
    body.errors = errors;
  }
  return res.status(statusCode).json(body);
}

module.exports = { sendSuccess, sendError };
