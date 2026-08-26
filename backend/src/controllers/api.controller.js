const apiService = require('../services/api.service');
const apiTestService = require('../services/apiTest.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');

exports.list = asyncHandler(async (req, res) => {
  const result = await apiService.listApis(req.user.teamId, req.query);
  sendSuccess(res, result.data, 'APIs retrieved', 200);
  res.locals.pagination = result.pagination;
});

exports.getById = asyncHandler(async (req, res) => {
  const api = await apiService.getApiById(req.user.teamId, req.params.id);
  sendSuccess(res, api);
});

exports.create = asyncHandler(async (req, res) => {
  const api = await apiService.createApi(req.user.teamId, req.body);
  sendSuccess(res, api, 'API created successfully', 201);
});

exports.update = asyncHandler(async (req, res) => {
  const api = await apiService.updateApi(req.user.teamId, req.params.id, req.body);
  sendSuccess(res, api, 'API updated');
});

exports.remove = asyncHandler(async (req, res) => {
  await apiService.deleteApi(req.user.teamId, req.params.id);
  sendSuccess(res, null, 'API deleted');
});

exports.addEndpoint = asyncHandler(async (req, res) => {
  const endpoint = await apiService.addEndpoint(req.user.teamId, req.params.id, req.body);
  sendSuccess(res, endpoint, 'Endpoint added', 201);
});

exports.test = asyncHandler(async (req, res) => {
  const result = await apiTestService.testApi(req.user.teamId, req.params.id, req.body);
  sendSuccess(res, result, 'API request completed');
});

exports.getDashboard = asyncHandler(async (req, res) => {
  const analyticsService = require('../services/analytics.service');
  const monitoringService = require('../services/monitoring.service');
  const incidentService = require('../services/incident.service');

  const [metrics, timeSeries, incidents] = await Promise.all([
    analyticsService.getDashboardMetrics(req.user.teamId),
    monitoringService.getMetricsTimeSeries(req.user.teamId, req.query.range || '24h'),
    incidentService.listIncidents(req.user.teamId, { status: 'ACTIVE', limit: 5 }),
  ]);

  const apis = await apiService.listApis(req.user.teamId, { limit: 100 });

  sendSuccess(res, {
    metrics: {
      totalApis: metrics.total_apis,
      uptime: parseFloat(metrics.uptime),
      avgLatency: metrics.avg_latency,
      errorRate: parseFloat(metrics.error_rate),
      totalRequests: parseInt(metrics.total_requests, 10),
    },
    requestVolume: timeSeries,
    apis: apis.data,
    activeIncidents: incidents,
  });
});
