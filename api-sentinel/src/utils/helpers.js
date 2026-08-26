export function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr) {
  return new Date(dateStr).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatTime(dateStr) {
  return new Date(dateStr).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatNumber(num) {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toLocaleString();
}

export function formatLatency(ms) {
  return `${ms} ms`;
}

export function formatPercent(value) {
  return `${value}%`;
}

export function getStatusColor(status) {
  const map = {
    healthy: 'success',
    degraded: 'warning',
    down: 'danger',
    active: 'danger',
    resolved: 'success',
    valid: 'success',
    warning: 'warning',
    critical: 'danger',
    high: 'danger',
    medium: 'warning',
    low: 'info',
  };
  return map[status] || 'default';
}

export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

export function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
