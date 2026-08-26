const contractService = require('../services/contract.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');

exports.list = asyncHandler(async (req, res) => {
  const contracts = await contractService.listContracts(req.user.teamId);
  sendSuccess(res, contracts);
});

exports.check = asyncHandler(async (req, res) => {
  const result = await contractService.checkContract(req.params.id);
  sendSuccess(res, result, result?.changeDetected ? 'Contract change detected' : 'Contract compatible');
});
