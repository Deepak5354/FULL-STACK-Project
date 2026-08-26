const logService = require('../services/log.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');

exports.list = asyncHandler(async (req, res) => {
  const logs = await logService.listLogs(req.user.teamId, req.query);
  sendSuccess(res, logs);
});

exports.getById = asyncHandler(async (req, res) => {
  const log = await logService.getLogById(req.user.teamId, req.params.id);
  sendSuccess(res, log);
});
