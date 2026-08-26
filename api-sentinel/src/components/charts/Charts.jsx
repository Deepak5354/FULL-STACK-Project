import { useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, BarChart, Bar, Cell,
} from 'recharts';
import ChartCard from './ChartCard';
import { chartTimeRanges, getRequestVolumeData, getLatencyData, getErrorRateData } from '../../data/mockData/analytics';

export function RequestVolumeChart({ defaultRange = '24h' }) {
  const [range, setRange] = useState(defaultRange);
  const data = getRequestVolumeData(range);

  return (
    <ChartCard
      title="Request Volume"
      subtitle="Total API requests over time"
      actions={
        chartTimeRanges.slice(0, 4).map((r) => (
          <button
            key={r.value}
            className={`time-range-btn ${range === r.value ? 'active' : ''}`}
            onClick={() => setRange(r.value)}
          >
            {r.label}
          </button>
        ))
      }
    >
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="reqGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="#94a3b8" />
          <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" />
          <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
          <Area type="monotone" dataKey="requests" stroke="#2563eb" fill="url(#reqGradient)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function LatencyChart({ defaultRange = '24h' }) {
  const [range, setRange] = useState(defaultRange);
  const data = getLatencyData(range);

  return (
    <ChartCard title="Latency Percentiles" subtitle="P50, P95, P99 over time">
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="#94a3b8" />
          <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" unit="ms" />
          <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
          <Line type="monotone" dataKey="p50" stroke="#059669" strokeWidth={2} dot={false} name="P50" />
          <Line type="monotone" dataKey="p95" stroke="#d97706" strokeWidth={2} dot={false} name="P95" />
          <Line type="monotone" dataKey="p99" stroke="#dc2626" strokeWidth={2} dot={false} name="P99" />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function ErrorRateChart({ defaultRange = '24h' }) {
  const data = getErrorRateData(defaultRange);

  return (
    <ChartCard title="Error Rate" subtitle="Percentage of failed requests">
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="#94a3b8" />
          <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" unit="%" />
          <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
          <Area type="monotone" dataKey="errorRate" stroke="#dc2626" fill="#fef2f2" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function ApiUsageChart({ data }) {
  return (
    <ChartCard title="API Usage" subtitle="Requests by API">
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis type="number" tick={{ fontSize: 11 }} stroke="#94a3b8" />
          <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} stroke="#94a3b8" width={120} />
          <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
          <Bar dataKey="requests" fill="#2563eb" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function StatusCodeChart({ data }) {
  return (
    <ChartCard title="Status Code Distribution" subtitle="Response status breakdown">
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="code" tick={{ fontSize: 11 }} stroke="#94a3b8" />
          <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" />
          <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
          <Bar dataKey="count" radius={[4, 4, 0, 0]}>
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
