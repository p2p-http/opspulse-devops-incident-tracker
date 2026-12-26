import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  Tooltip,
  Legend,
  XAxis,
  YAxis,
} from 'recharts';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { UrgencyBadge } from '../components/Badges';
import Layout from '../components/Layout';

const severityColors = {
  Critical: '#ef4444',
  High: '#f97316',
  Medium: '#eab308',
  Low: '#22c55e',
};

const statusColors = {
  Open: '#3b82f6',
  'In Progress': '#8b5cf6',
  Resolved: '#22c55e',
  Closed: '#9ca3af',
};

const emptyStats = {
  total: 0,
  open: 0,
  inProgress: 0,
  critical: 0,
  resolved: 0,
  slaAtRisk: 0,
  bySeverity: { Critical: 0, High: 0, Medium: 0, Low: 0 },
  byStatus: { Open: 0, 'In Progress': 0, Resolved: 0, Closed: 0 },
  topUrgent: [],
};

export default function Dashboard() {
  const [stats, setStats] = useState(emptyStats);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, incidentsRes] = await Promise.all([
        api.get('/incidents/stats/dashboard'),
        api.get('/incidents'),
      ]);
      setStats(statsRes.data);
      setIncidents(incidentsRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Build severity bar data from bySeverity
  const severityData = Object.entries(stats.bySeverity || {}).map(([name, value]) => ({
    name,
    value,
  }));

  // Build status pie data from byStatus
  const statusData = Object.entries(stats.byStatus || {}).map(([name, value]) => ({
    name,
    value,
  }));

  const topUrgent = [...incidents]
    .sort((a, b) => (b.urgencyScore || 0) - (a.urgencyScore || 0))
    .slice(0, 5);

  const statCards = [
    { label: 'Total', value: stats.total },
    { label: 'Open', value: stats.open },
    { label: 'In Progress', value: stats.inProgress },
    { label: 'Critical', value: stats.critical },
    { label: 'Resolved', value: stats.resolved },
    { label: 'SLA at Risk', value: stats.slaAtRisk },
  ];

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center py-24">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600" />
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="max-w-md mx-auto text-center py-24 bg-white rounded-xl border border-gray-200 p-8">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            type="button"
            onClick={fetchData}
            className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm">Overview of incidents and SLA status</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm"
          >
            <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            <p className="text-sm text-gray-500 mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Incidents by Severity</h2>
          {severityData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={severityData} margin={{ top: 5 }}>
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
              <Bar dataKey="value" name="Count" radius={[4, 4, 0, 0]}>
                {severityData.map((entry) => (
                  <Cell key={entry.name} fill={severityColors[entry.name] || '#9ca3af'} />
                ))}
              </Bar>
              <Tooltip />
              <Legend />
            </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-sm py-10 text-center">No data</p>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Incidents by Status</h2>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
              <Pie
                data={statusData}
                dataKey="value"
                nameKey="name"
                innerRadius={50}
                outerRadius={90}
                paddingAngle={2}
              >
                {statusData.map((entry) => (
                  <Cell key={entry.name} fill={statusColors[entry.name] || '#9ca3af'} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-sm py-10 text-center">No data</p>
          )}
        </div>
      </div>

      {/* Top Urgent Incidents */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Top Urgent Incidents</h2>
        {topUrgent.length > 0 ? (
          <ul className="divide-y divide-gray-100">
            {topUrgent.map((incident) => (
              <li
                key={incident._id}
                className="py-3 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => navigate(`/incidents/${incident._id}`)}
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <p className="font-medium text-gray-900">{incident.title}</p>
                    <p className="text-sm text-gray-500">
                      {incident.service}
                      {incident.assignedTo ? ` · ${incident.assignedTo}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <UrgencyBadge urgencyScore={incident.urgencyScore} urgencyLevel={incident.urgencyLevel} />
                    {incident.slaDeadline && (
                      <span className="text-sm text-gray-500">
                        SLA: {new Date(incident.slaDeadline).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500 text-sm py-6 text-center">No incidents yet.</p>
        )}
      </div>

      {/* Badges usage demo (also shows SeverityBadge/StatusBadge availability) */}
      <div className="hidden">
        <SeverityBadge severity="Critical" />
        <StatusBadge status="Open" />
      </div>
    </Layout>
  );
}