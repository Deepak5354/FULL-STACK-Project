function generateTimeSeries(hours, baseValue, variance = 0.2) {
  const data = [];
  const now = new Date();
  for (let i = hours; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 3600000);
    const random = 1 + (Math.random() - 0.5) * variance;
    data.push({
      time: time.toISOString(),
      label: time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      value: Math.round(baseValue * random),
      requests: Math.round(baseValue * random * 10),
      latency: Math.round(100 + Math.random() * 200),
      errorRate: +(Math.random() * 3).toFixed(2),
    });
  }
  return data;
}

export const chartTimeRanges = [
  { value: '1h', label: '1 hour', hours: 1 },
  { value: '6h', label: '6 hours', hours: 6 },
  { value: '24h', label: '24 hours', hours: 24 },
  { value: '7d', label: '7 days', hours: 168 },
  { value: '30d', label: '30 days', hours: 720 },
];

export function getRequestVolumeData(range = '24h') {
  const config = chartTimeRanges.find((r) => r.value === range) || chartTimeRanges[2];
  const points = Math.min(config.hours, 48);
  const step = config.hours / points;
  const data = [];
  const now = new Date();
  for (let i = points; i >= 0; i--) {
    const time = new Date(now.getTime() - i * step * 3600000);
    data.push({
      time: time.toISOString(),
      label: config.hours <= 24
        ? time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
        : time.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      requests: Math.round(8000 + Math.random() * 12000),
      successful: Math.round(7500 + Math.random() * 11000),
      failed: Math.round(100 + Math.random() * 500),
    });
  }
  return data;
}

export function getLatencyData(range = '24h') {
  const config = chartTimeRanges.find((r) => r.value === range) || chartTimeRanges[2];
  const points = Math.min(config.hours, 48);
  const step = config.hours / points;
  const data = [];
  const now = new Date();
  for (let i = points; i >= 0; i--) {
    const time = new Date(now.getTime() - i * step * 3600000);
    data.push({
      label: config.hours <= 24
        ? time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
        : time.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      p50: Math.round(80 + Math.random() * 40),
      p95: Math.round(200 + Math.random() * 100),
      p99: Math.round(400 + Math.random() * 200),
    });
  }
  return data;
}

export function getErrorRateData(range = '24h') {
  const config = chartTimeRanges.find((r) => r.value === range) || chartTimeRanges[2];
  const points = Math.min(config.hours, 48);
  const step = config.hours / points;
  const data = [];
  const now = new Date();
  for (let i = points; i >= 0; i--) {
    const time = new Date(now.getTime() - i * step * 3600000);
    data.push({
      label: config.hours <= 24
        ? time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
        : time.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      errorRate: +(0.5 + Math.random() * 2).toFixed(2),
    });
  }
  return data;
}

export const statusCodeDistribution = [
  { code: '200', count: 892000, fill: '#059669' },
  { code: '201', count: 124000, fill: '#10b981' },
  { code: '400', count: 8900, fill: '#d97706' },
  { code: '401', count: 3200, fill: '#f59e0b' },
  { code: '404', count: 5600, fill: '#fbbf24' },
  { code: '500', count: 4200, fill: '#dc2626' },
  { code: '503', count: 1800, fill: '#ef4444' },
];

export const apiUsageData = [
  { name: 'Analytics API', requests: 1200000 },
  { name: 'Search API', requests: 890000 },
  { name: 'Users API', requests: 482000 },
  { name: 'Orders API', requests: 356000 },
  { name: 'Payment API', requests: 284000 },
  { name: 'Auth API', requests: 670000 },
  { name: 'Inventory API', requests: 198000 },
  { name: 'Notification API', requests: 124000 },
];

export const topEndpoints = [
  { endpoint: 'POST /analytics/events', requests: 980000, avgLatency: 89 },
  { endpoint: 'GET /search', requests: 780000, avgLatency: 298 },
  { endpoint: 'POST /auth/token', requests: 340000, avgLatency: 145 },
  { endpoint: 'GET /users', requests: 210000, avgLatency: 98 },
  { endpoint: 'POST /orders', requests: 120000, avgLatency: 234 },
];

export const dashboardMetrics = {
  totalApis: 8,
  uptime: 99.2,
  avgLatency: 234,
  errorRate: 1.8,
  totalRequests: 4200000,
  successfulRequests: 4120000,
  failedRequests: 80000,
};

export const monitoringSummary = {
  healthy: 5,
  degraded: 2,
  down: 1,
  availability24h: 99.2,
  availability7d: 99.5,
  availability30d: 99.7,
  latencyP50: 124,
  latencyP95: 456,
  latencyP99: 890,
};

export { generateTimeSeries };
