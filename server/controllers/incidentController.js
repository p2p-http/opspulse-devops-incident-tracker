const Incident = require('../models/Incident');
const { withUrgency } = require('../utils/urgency');

const fields = ['title','description','service','category','severity','status','assignedTo','slaDeadline'];

function pick(body) {
  const data = {};
  for (const f of fields) if (body[f] !== undefined) data[f] = body[f];
  return data;
}

async function findOwn(req, res) {
  const incident = await Incident.findOne({ _id: req.params.id, createdBy: req.user._id });
  if (!incident) res.status(404).json({ message: 'Incident not found' });
  return incident;
}

async function list(req, res, next) {
  try {
    const query = { createdBy: req.user._id };
    if (req.query.status) query.status = req.query.status;
    if (req.query.severity) query.severity = req.query.severity;
    if (req.query.category) query.category = req.query.category;
    if (req.query.search) {
      const s = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [{ title: new RegExp(s, 'i') }, { service: new RegExp(s, 'i') }, { assignedTo: new RegExp(s, 'i') }];
    }
    const incidents = await Incident.find(query).sort({ createdAt: -1 });
    res.json(incidents.map(withUrgency).sort((a, b) => b.urgencyScore - a.urgencyScore));
  } catch (e) { next(e); }
}

async function create(req, res, next) {
  try {
    const data = pick(req.body);
    if (!data.title || !data.description || !data.service || !data.slaDeadline) {
      return res.status(400).json({ message: 'Title, description, service and SLA deadline are required' });
    }
    const incident = await Incident.create({
      ...data,
      createdBy: req.user._id,
      activity: [{ text: `Incident created by ${req.user.name}` }]
    });
    res.status(201).json(withUrgency(incident));
  } catch (e) { next(e); }
}

async function getOne(req, res, next) {
  try {
    const incident = await findOwn(req, res);
    if (incident) res.json(withUrgency(incident));
  } catch (e) { next(e); }
}

async function update(req, res, next) {
  try {
    const incident = await findOwn(req, res);
    if (!incident) return;
    const oldStatus = incident.status;
    Object.assign(incident, pick(req.body));
    incident.activity.push({ text: oldStatus !== incident.status ? `Status changed from ${oldStatus} to ${incident.status}` : 'Incident updated' });
    await incident.save();
    res.json(withUrgency(incident));
  } catch (e) { next(e); }
}

async function remove(req, res, next) {
  try {
    const incident = await findOwn(req, res);
    if (!incident) return;
    await incident.deleteOne();
    res.json({ message: 'Incident deleted' });
  } catch (e) { next(e); }
}

async function addComment(req, res, next) {
  try {
    const text = String(req.body.text || '').trim();
    if (!text) return res.status(400).json({ message: 'Comment text is required' });
    const incident = await findOwn(req, res);
    if (!incident) return;
    incident.comments.push({ author: req.user.name, text });
    incident.activity.push({ text: `Comment added by ${req.user.name}` });
    await incident.save();
    res.status(201).json(withUrgency(incident));
  } catch (e) { next(e); }
}

async function stats(req, res, next) {
  try {
    const incidents = (await Incident.find({ createdBy: req.user._id })).map(withUrgency);
    const count = (fn) => incidents.filter(fn).length;
    const by = (key, values) => Object.fromEntries(values.map(v => [v, count(i => i[key] === v)]));
    res.json({
      total: incidents.length,
      open: count(i => i.status === 'Open'),
      inProgress: count(i => i.status === 'In Progress'),
      critical: count(i => i.severity === 'Critical' && i.status !== 'Resolved' && i.status !== 'Closed'),
      resolved: count(i => i.status === 'Resolved' || i.status === 'Closed'),
      slaAtRisk: count(i => i.status !== 'Resolved' && i.status !== 'Closed' && new Date(i.slaDeadline) - Date.now() < 24 * 36e5),
      bySeverity: by('severity', ['Critical','High','Medium','Low']),
      byStatus: by('status', ['Open','In Progress','Resolved','Closed']),
      topUrgent: incidents.sort((a, b) => b.urgencyScore - a.urgencyScore).slice(0, 5)
    });
  } catch (e) { next(e); }
}

module.exports = { list, create, getOne, update, remove, addComment, stats };
