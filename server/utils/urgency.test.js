const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateUrgency } = require('./urgency');

const hoursFromNow = (h) => new Date(Date.now() + h * 60 * 60 * 1000);

test('critical open overdue incident scores 85', () => {
  const result = calculateUrgency({
    severity: 'Critical', status: 'Open', category: 'Database',
    slaDeadline: hoursFromNow(-2), createdAt: new Date(),
  });
  assert.equal(result.urgencyScore, 85);
  assert.equal(result.urgencyLevel, 'Critical');
  assert.ok(result.urgencyReasons.some((r) => r.includes('SLA overdue')));
});

test('high in-progress incident due soon scores 62', () => {
  const result = calculateUrgency({
    severity: 'High', status: 'In Progress', category: 'API',
    slaDeadline: hoursFromNow(2), createdAt: new Date(),
  });
  assert.equal(result.urgencyScore, 62);
  assert.equal(result.urgencyLevel, 'High');
});

test('resolved incident stays low urgency', () => {
  const result = calculateUrgency({
    severity: 'Critical', status: 'Resolved', category: 'Database',
    slaDeadline: hoursFromNow(-5), createdAt: new Date(),
  });
  assert.ok(result.urgencyScore <= 10);
  assert.equal(result.urgencyLevel, 'Low');
});

test('suggested checks match category', () => {
  const result = calculateUrgency({
    severity: 'Medium', status: 'Open', category: 'Database',
    slaDeadline: hoursFromNow(48), createdAt: new Date(),
  });
  assert.ok(result.suggestedChecks.length >= 3);
});
