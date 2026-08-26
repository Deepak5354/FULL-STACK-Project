/**
 * Reliability Score Formula:
 * Availability × 40% + Error Performance × 25% + Latency Performance × 20% + Timeout Performance × 15%
 *
 * @param {object} metrics - { uptime, errorRate, latency, timeoutRate, latencyThreshold }
 * @returns {number} score 0-100
 */
function calculateReliabilityScore(metrics) {
  const {
    uptime = 100,
    errorRate = 0,
    latency = 0,
    timeoutRate = 0,
    latencyThreshold = 500,
  } = metrics;

  const availabilityScore = Math.min(100, Math.max(0, uptime));

  const errorPerformance = Math.max(0, 100 - errorRate * 10);

  const latencyRatio = latencyThreshold > 0 ? latency / latencyThreshold : 0;
  const latencyPerformance = Math.max(0, 100 - latencyRatio * 50);

  const timeoutPerformance = Math.max(0, 100 - timeoutRate * 15);

  const score =
    availabilityScore * 0.4 +
    errorPerformance * 0.25 +
    latencyPerformance * 0.2 +
    timeoutPerformance * 0.15;

  return Math.round(Math.min(100, Math.max(0, score)));
}

function deriveApiStatus(reliabilityScore, errorRate) {
  if (errorRate >= 10 || reliabilityScore < 60) return 'down';
  if (errorRate >= 2 || reliabilityScore < 85) return 'degraded';
  return 'healthy';
}

module.exports = { calculateReliabilityScore, deriveApiStatus };
