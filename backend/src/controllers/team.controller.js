const teamService = require('../services/team.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');

exports.list = asyncHandler(async (req, res) => {
  const members = await teamService.listMembers(req.user.teamId);
  sendSuccess(res, members);
});

exports.invite = asyncHandler(async (req, res) => {
  const member = await teamService.inviteMember(req.user.teamId, req.body);
  sendSuccess(res, member, 'Invitation sent', 201);
});
