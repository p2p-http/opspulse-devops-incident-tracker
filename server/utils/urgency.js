const suggestedChecks = require('./suggestedChecks');

function calculateUrgency(incident) {
  const severityPoints = { Critical: 40, High: 30, Medium: 15, Low: 5 };
  const statusPoints = { Open: 20, 'In Progress': 12, Resolved: 0, Closed: 0 };
  const reasons = [];
  let score = 0;

  const severity = severityPoints[incident.severity] || 0;
  score += severity;
  reasons.push(`${incident.severity} severity (+${severity})`);

  const status = statusPoints[incident.status] || 0;
  score += status;
  if (status) reasons.push(`${incident.status} status (+${status})`);

  const hoursLeft = (new Date(incident.slaDeadline) - Date.now()) / 36e5;
  let sla = 0;
  if (hoursLeft < 0) { sla = 25; reasons.push('SLA overdue (+25)'); }
  else if (hoursLeft <= 4) { sla = 20; reasons.push('SLA due within 4 hours (+20)'); }
  else if (hoursLeft <= 24) { sla = 12; reasons.push('SLA due within 24 hours (+12)'); }
  else if (hoursLeft <= 72) { sla = 5; reasons.push('SLA due within 72 hours (+5)'); }
  score += sla;

  const ageDays = Math.floor((Date.now() - new Date(incident.createdAt)) / 864e5);
  const age = Math.min(Math.max(ageDays, 0), 15);
  score += age;
  if (age) reasons.push(`Open for ${ageDays} day(s) (+${age})`);

  score = Math.min(score, 100);
  if (incident.status === 'Resolved' || incident.status === 'Closed') {
    score = Math.min(score, 10);
    reasons.push('Resolved/closed cap applied (max 10)');
  }

  const level = score >= 75 ? 'Critical' : score >= 50 ? 'High' : score >= 25 ? 'Medium' : 'Low';
  return { urgencyScore: score, urgencyLevel: level, urgencyReasons: reasons, suggestedChecks: suggestedChecks(incident.category) };
}

function withUrgency(incident) {
  const obj = incident.toObject ? incident.toObject() : { ...incident };
  return { ...obj, ...calculateUrgency(obj) };
}

module.exports = { calculateUrgency, withUrgency };
