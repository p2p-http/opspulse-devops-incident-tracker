import React from 'react';

/**
 * SeverityBadge - colors: Critical red, High orange, Medium yellow, Low green
 */
export function SeverityBadge({ severity }) {
  const colors = {
    Critical: 'bg-red-100 text-red-800',
    High: 'bg-orange-100 text-orange-800',
    Medium: 'bg-yellow-100 text-yellow-800',
    Low: 'bg-green-100 text-green-800',
  };

  const className = colors[severity] || 'bg-gray-100 text-gray-800';

  return (
    <span className={className} role="button" aria-label={`Severity: ${severity}`}>
      {severity}
    </span>
  );
}

/**
 * StatusBadge - colors: Open blue, In Progress purple, Resolved green, Closed gray
 */
export function StatusBadge({ status }) {
  const colors = {
    Open: 'bg-blue-100 text-blue-800',
    'In Progress': 'bg-purple-100 text-purple-800',
    Resolved: 'bg-green-100 text-green-800',
    Closed: 'bg-gray-100 text-gray-800',
  };

  const className = colors[status] || 'bg-gray-100 text-gray-800';

  return (
    <span className={className} role="button" aria-label={`Status: ${status}`}>
      {status}
    </span>
  );
}

/**
 * UrgencyBadge - shows score like "92 · Critical"
 */
export function UrgencyBadge({ urgencyScore, urgencyLevel }) {
  const score = Number(urgencyScore);
  const colors = {
    Critical: 'bg-red-100 text-red-800',
    High: 'bg-orange-100 text-orange-800',
    Medium: 'bg-yellow-100 text-yellow-800',
    Low: 'bg-green-100 text-green-800',
  };

  const level = urgencyLevel || '';
  const label = `${score} · ${level || 'Critical'}`;

  return (
    <span
      role="button"
      aria-label={`Urgency: ${label}`}
      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500`}
    >
      <span className={colors[level] || 'bg-red-100 text-red-800'}>
        {label}
      </span>
    </span>
  );
}