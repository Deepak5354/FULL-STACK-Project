const apiKeyService = require('../services/apiKey.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');

exports.list = asyncHandler(async (req, res) => {
  const keys = await apiKeyService.listKeys(req.user.teamId);
  sendSuccess(res, keys);
});

exports.create = asyncHandler(async (req, res) => {
  const key = await apiKeyService.createKey(req.user.teamId, req.body);
  sendSuccess(res, key, 'API key created. Store it securely — it will not be shown again.', 201);
});

exports.revoke = asyncHandler(async (req, res) => {
  await apiKeyService.revokeKey(req.user.teamId, req.params.id);
  sendSuccess(res, null, 'API key revoked');
});
