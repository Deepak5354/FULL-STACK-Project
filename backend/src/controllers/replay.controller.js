const replayService = require('../services/replay.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');

exports.getFailed = asyncHandler(async (req, res) => {
  const failed = await replayService.getFailedRequests(req.user.teamId);
  sendSuccess(res, failed);
});

exports.replay = asyncHandler(async (req, res) => {
  const result = await replayService.replayRequest(req.user.teamId, req.params.logId);
  sendSuccess(res, result, 'Request replayed successfully');
});
