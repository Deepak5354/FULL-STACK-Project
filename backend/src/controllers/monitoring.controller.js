const monitoringService = require('../services/monitoring.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');

exports.getSummary = asyncHandler(async (req, res) => {
  await monitoringService.detectAnomalies(req.user.teamId);
  const [summary, anomalies, apis] = await Promise.all([
    monitoringService.getMonitoringSummary(req.user.teamId),
    monitoringService.getAnomalies(req.user.teamId),
    require('../services/api.service').listApis(req.user.teamId, { limit: 100 }),
  ]);
  sendSuccess(res, { summary, anomalies, apis: apis.data });
});

exports.getMetrics = asyncHandler(async (req, res) => {
  const data = await monitoringService.getMetricsTimeSeries(req.user.teamId, req.query.range);
  sendSuccess(res, data);
});
