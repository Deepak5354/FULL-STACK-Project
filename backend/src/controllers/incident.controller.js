const incidentService = require('../services/incident.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');

exports.list = asyncHandler(async (req, res) => {
  const incidents = await incidentService.listIncidents(req.user.teamId, req.query);
  sendSuccess(res, incidents);
});

exports.getById = asyncHandler(async (req, res) => {
  const incident = await incidentService.getIncidentById(req.user.teamId, req.params.id);
  sendSuccess(res, incident);
});

exports.resolve = asyncHandler(async (req, res) => {
  await incidentService.resolveIncident(req.params.id);
  sendSuccess(res, null, 'Incident resolved');
});
