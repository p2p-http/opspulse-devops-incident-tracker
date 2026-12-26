import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import { SeverityBadge, StatusBadge, UrgencyBadge } from '../components/Badges';

const statusOptions = ['All', 'Open', 'In Progress', 'Resolved', 'Closed'];
const severityOptions = ['All', 'Critical', 'High', 'Medium', 'Low'];
const categoryOptions = ['All', 'Database', 'API', 'Deployment', 'Network', 'Security', 'Performance', 'Other'];

const emptyFilters = {
  search: '',
  status: 'All',
  severity: 'All',
  category: 'All',
};

const emptyIncidents = {
  items: [],
  total: 0,
  dataLoading: true,
  error: null,
};

export default function Incidents() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [filters, setFilters] = useState(emptyFilters);
  const [incidents, setIncidents] = useState(emptyIncidents);
  const [dataLoading, setDataLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setFilters((prev) => ({ ...prev, search: value }));
  };

  const fetchIncidents = useCallback(async () => {
    setDataLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.status !== 'All') params.append('status', filters.status);
      if (filters.severity !== 'All') params.append('severity', filters.severity);
      if (filters.category !== 'All') params.append('category', filters.category);

      const response = await api.get('/incidents', { params });
      setIncidents({
        items: response.data,
        total: response.data.length,
        dataLoading: false,
        error: null,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch incidents.');
      setIncidents({
        items: [],
        total: 0,
        dataLoading: false,
        error: err.response?.data?.message || 'Failed to fetch incidents.',
      });
    } finally {
      setDataLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    if (!loading) {
      fetchIncidents();
    }
  }, [fetchIncidents, loading]);

  const handleLogout = () => {
    user?.logout();
    navigate('/login');
  };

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
            onClick={fetchIncidents}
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
        <h1 className="text-2xl font-bold text-gray-900">Incidents</h1>
        <p className="text-gray-500 text-sm">Manage your incidents list</p>
        <button
          type="button"
          onClick={() => navigate('/incidents/new')}
          className="px-4 py-2 bg-purple-600 text-white font-medium rounded-md hover:bg-purple-700 transition-colors shadow-sm"
        >
          New Incident
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Filters</h2>
          <form className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Search
              </label>
              <input
                type="text"
                value={filters.search}
                onChange={handleSearchChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-colors"
                placeholder="Search incidents..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={filters.status}
                onChange={handleFilterChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-colors"
              >
                <option value="All">All</option>
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Severity
              </label>
              <select
                value={filters.severity}
                onChange={handleFilterChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-colors"
              >
                <option value="All">All</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <select
                value={filters.category}
                onChange={handleFilterChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-colors"
              >
                <option value="All">All</option>
                <option value="Database">Database</option>
                <option value="API">API</option>
                <option value="Deployment">Deployment</option>
                <option value="Network">Network</option>
                <option value="Security">Security</option>
                <option value="Performance">Performance</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </form>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm lg:col-span-2">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Incidents List</h2>
          {incidents.items.length > 0 ? (
            <div className="space-y-4">
              {incidents.items.map((incident) => (
                <div
                  key={incident._id}
                  className="bg-white rounded-lg border border-gray-100 p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => navigate(`/incidents/${incident._id}`)}
                >
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="w-full">
                      <p className="font-medium text-gray-900">{incident.title}</p>
                      <p className="text-sm text-gray-500">
                        {incident.service}
                        {incident.assignedTo ? ` · ${incident.assignedTo}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <SeverityBadge severity={incident.severity} />
                      <StatusBadge status={incident.status} />
                      <UrgencyBadge urgencyScore={incident.urgencyScore} urgencyLevel={incident.urgencyLevel} />
                    </div>
                  </div>
                  {incident.slaDeadline && (
                    <p className={`text-sm text-gray-500 ${incident.slaDeadline && new Date(incident.slaDeadline) < new Date() && !['Resolved', 'Closed'].includes(incident.status) ? 'text-red-600' : 'text-gray-600'}`}>
                      SLA: {new Date(incident.slaDeadline).toLocaleString()}
                      {incident.slaDeadline && new Date(incident.slaDeadline) < new Date() && !['Resolved', 'Closed'].includes(incident.status) ? <span className="text-red-600 font-semibold"> · Overdue</span> : null}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : incidents.dataLoading ? (
            <div className="flex justify-center py-24">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600" />
            </div>
          ) : (
            <div className="text-center py-6">
              <p className="text-gray-500 text-sm">No incidents found.</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}