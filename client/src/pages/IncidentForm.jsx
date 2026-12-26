import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import api from '../api';

const categories = ['Database', 'API', 'Deployment', 'Network', 'Security', 'Performance', 'Other'];
const severities = ['Critical', 'High', 'Medium', 'Low'];
const statuses = ['Open', 'In Progress', 'Resolved', 'Closed'];

function toLocalInput(date) {
  const d = new Date(date);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function IncidentForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [form, setForm] = useState({
    title: '', description: '', service: '', category: 'Other',
    severity: 'Medium', status: 'Open', assignedTo: '',
    slaDeadline: toLocalInput(Date.now() + 24 * 36e5)
  });
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/incidents/${id}`)
      .then(({ data }) => setForm({
        title: data.title, description: data.description, service: data.service,
        category: data.category, severity: data.severity, status: data.status,
        assignedTo: data.assignedTo || '', slaDeadline: toLocalInput(data.slaDeadline)
      }))
      .catch((e) => setError(e.response?.data?.message || 'Could not load incident'))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = { ...form, slaDeadline: new Date(form.slaDeadline).toISOString() };
      const { data } = isEdit
        ? await api.put(`/incidents/${id}`, payload)
        : await api.post('/incidents', payload);
      navigate(`/incidents/${data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save incident');
    } finally {
      setSaving(false);
    }
  }

  const input = 'w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500';
  const label = 'block text-sm font-medium text-gray-700 mb-1';

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Link to="/incidents" className="text-purple-600 text-sm">← Back to incidents</Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-3 mb-6">{isEdit ? 'Edit Incident' : 'New Incident'}</h1>
        {loading ? <p className="text-gray-500">Loading…</p> : (
          <form onSubmit={submit} className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-5">
            {error && <div className="bg-red-50 text-red-700 rounded-lg px-4 py-3 text-sm">{error}</div>}
            <div>
              <label className={label}>Title *</label>
              <input name="title" required maxLength="140" value={form.title} onChange={change} className={input} placeholder="Database connection pool exhausted" />
            </div>
            <div>
              <label className={label}>Description *</label>
              <textarea name="description" required rows="4" value={form.description} onChange={change} className={input} placeholder="What is happening and who is affected?" />
            </div>
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className={label}>Service *</label>
                <input name="service" required value={form.service} onChange={change} className={input} placeholder="payment-api" />
              </div>
              <div>
                <label className={label}>Assigned to</label>
                <input name="assignedTo" value={form.assignedTo} onChange={change} className={input} placeholder="Alice Johnson" />
              </div>
              <div>
                <label className={label}>Category</label>
                <select name="category" value={form.category} onChange={change} className={input}>
                  {categories.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className={label}>Severity</label>
                <select name="severity" value={form.severity} onChange={change} className={input}>
                  {severities.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className={label}>Status</label>
                <select name="status" value={form.status} onChange={change} className={input}>
                  {statuses.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className={label}>SLA deadline *</label>
                <input type="datetime-local" name="slaDeadline" required value={form.slaDeadline} onChange={change} className={input} />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button disabled={saving} className="bg-purple-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50">
                {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create incident'}
              </button>
              <Link to="/incidents" className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-700">Cancel</Link>
            </div>
          </form>
        )}
      </div>
    </Layout>
  );
}
