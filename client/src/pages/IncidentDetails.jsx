import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import { SeverityBadge, StatusBadge, UrgencyBadge } from '../components/Badges';
import api from '../api';

const statuses = ['Open', 'In Progress', 'Resolved', 'Closed'];

export default function IncidentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [incident, setIncident] = useState(null);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get(`/incidents/${id}`)
      .then(({ data }) => setIncident(data))
      .catch((e) => setError(e.response?.data?.message || 'Could not load incident'))
      .finally(() => setLoading(false));
  }, [id]);

  async function changeStatus(status) {
    setBusy(true);
    try {
      const { data } = await api.put(`/incidents/${id}`, { status });
      setIncident(data);
    } catch (e) {
      setError(e.response?.data?.message || 'Could not update status');
    } finally { setBusy(false); }
  }

  async function addComment(e) {
    e.preventDefault();
    if (!comment.trim()) return;
    setBusy(true);
    try {
      const { data } = await api.post(`/incidents/${id}/comments`, { text: comment.trim() });
      setIncident(data);
      setComment('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add comment');
    } finally { setBusy(false); }
  }

  async function remove() {
    if (!window.confirm('Delete this incident permanently?')) return;
    setBusy(true);
    try {
      await api.delete(`/incidents/${id}`);
      navigate('/incidents');
    } catch (e) {
      setError(e.response?.data?.message || 'Could not delete incident');
      setBusy(false);
    }
  }

  if (loading) return <Layout><div className="max-w-5xl mx-auto px-4 py-10 text-gray-500">Loading incident…</div></Layout>;
  if (!incident) return <Layout><div className="max-w-5xl mx-auto px-4 py-10 text-red-600">{error || 'Incident not found'}</div></Layout>;

  const overdue = new Date(incident.slaDeadline) < new Date() && !['Resolved', 'Closed'].includes(incident.status);
  const card = 'bg-white rounded-xl border border-gray-200 shadow-sm p-6';

  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <Link to="/incidents" className="text-purple-600 text-sm">← Back to incidents</Link>

        <div className={card}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{incident.title}</h1>
              <p className="text-gray-500 mt-1">{incident.service} · {incident.category}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <SeverityBadge severity={incident.severity} />
              <StatusBadge status={incident.status} />
              <UrgencyBadge urgencyScore={incident.urgencyScore} urgencyLevel={incident.urgencyLevel} />
            </div>
          </div>
          <p className="text-gray-700 mt-5 whitespace-pre-wrap">{incident.description}</p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6 text-sm">
            <div><p className="text-gray-500">Assigned to</p><p className="font-medium text-gray-900">{incident.assignedTo || 'Unassigned'}</p></div>
            <div><p className="text-gray-500">Created</p><p className="font-medium text-gray-900">{new Date(incident.createdAt).toLocaleString()}</p></div>
            <div><p className="text-gray-500">SLA deadline</p><p className={`font-medium ${overdue ? 'text-red-600' : 'text-gray-900'}`}>{new Date(incident.slaDeadline).toLocaleString()}{overdue ? ' · Overdue' : ''}</p></div>
            <div>
              <p className="text-gray-500 mb-1">Change status</p>
              <select value={incident.status} disabled={busy} onChange={(e) => changeStatus(e.target.value)} className="rounded-lg border border-gray-300 px-2 py-1.5">
                {statuses.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <Link to={`/incidents/${id}/edit`} className="bg-purple-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-purple-700">Edit</Link>
            <button onClick={remove} disabled={busy} className="px-4 py-2 rounded-lg border border-red-300 text-red-600 hover:bg-red-50 disabled:opacity-50">Delete</button>
          </div>
          {error && <p className="text-red-600 text-sm mt-4">{error}</p>}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className={card}>
            <h2 className="font-semibold text-gray-900 mb-3">Why this urgency score?</h2>
            <p className="text-4xl font-bold text-gray-900">{incident.urgencyScore}<span className="text-base text-gray-500"> / 100 · {incident.urgencyLevel}</span></p>
            <ul className="mt-4 space-y-2 text-sm text-gray-700">
              {(incident.urgencyReasons || []).map((r, i) => <li key={i}>• {r}</li>)}
            </ul>
          </div>
          <div className={card}>
            <h2 className="font-semibold text-gray-900 mb-3">Suggested first checks</h2>
            <ol className="space-y-2 text-sm text-gray-700 list-decimal list-inside">
              {(incident.suggestedChecks || []).map((c, i) => <li key={i}>{c}</li>)}
            </ol>
          </div>
        </div>

        <div className={card}>
          <h2 className="font-semibold text-gray-900 mb-4">Comments</h2>
          <div className="space-y-4">
            {(incident.comments || []).length === 0 && <p className="text-gray-500 text-sm">No comments yet.</p>}
            {(incident.comments || []).map((c) => (
              <div key={c._id} className="border-l-2 border-purple-200 pl-4">
                <p className="text-sm"><span className="font-medium text-gray-900">{c.author}</span> <span className="text-gray-400">· {new Date(c.createdAt).toLocaleString()}</span></p>
                <p className="text-gray-700 text-sm mt-1">{c.text}</p>
              </div>
            ))}
          </div>
          <form onSubmit={addComment} className="flex gap-3 mt-6">
            <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Add an update…" className="flex-1 rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500" />
            <button disabled={busy || !comment.trim()} className="bg-purple-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50">Comment</button>
          </form>
        </div>

        <div className={card}>
          <h2 className="font-semibold text-gray-900 mb-4">Activity timeline</h2>
          <div className="space-y-3">
            {[...(incident.activity || [])].reverse().map((a, i) => (
              <div key={i} className="flex gap-3 text-sm">
                <span className="mt-1.5 h-2 w-2 rounded-full bg-purple-500 shrink-0" />
                <p className="text-gray-700">{a.text} <span className="text-gray-400">· {new Date(a.timestamp).toLocaleString()}</span></p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
