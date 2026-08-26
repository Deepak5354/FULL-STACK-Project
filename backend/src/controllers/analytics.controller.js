const analyticsService = require('../services/analytics.service');
const monitoringService = require('../services/monitoring.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');

exports.getAnalytics = asyncHandler(async (req, res) => {
  const analytics = await analyticsService.getAnalytics(req.user.teamId, req.query.range);
  const timeSeries = await monitoringService.getMetricsTimeSeries(req.user.teamId, req.query.range || '7d');
  sendSuccess(res, { ...analytics, requestVolume: timeSeries });
});
