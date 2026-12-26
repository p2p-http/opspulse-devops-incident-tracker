const base = 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold';

export function SeverityBadge({ severity }) {
  const colors = {
    Critical: 'bg-red-100 text-red-800',
    High: 'bg-orange-100 text-orange-800',
    Medium: 'bg-yellow-100 text-yellow-800',
    Low: 'bg-green-100 text-green-800',
  };
  return <span className={`${base} ${colors[severity] || 'bg-gray-100 text-gray-800'}`}>{severity}</span>;
}

export function StatusBadge({ status }) {
  const colors = {
    Open: 'bg-blue-100 text-blue-800',
    'In Progress': 'bg-purple-100 text-purple-800',
    Resolved: 'bg-green-100 text-green-800',
    Closed: 'bg-gray-100 text-gray-800',
  };
  return <span className={`${base} ${colors[status] || 'bg-gray-100 text-gray-800'}`}>{status}</span>;
}

export function UrgencyBadge({ urgencyScore, urgencyLevel }) {
  const colors = {
    Critical: 'bg-red-600 text-white',
    High: 'bg-orange-500 text-white',
    Medium: 'bg-yellow-400 text-yellow-900',
    Low: 'bg-green-500 text-white',
  };
  return (
    <span className={`${base} ${colors[urgencyLevel] || 'bg-gray-500 text-white'}`}>
      {Number(urgencyScore)} · {urgencyLevel}
    </span>
  );
}
