const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  author: { type: String, required: true, trim: true },
  text: { type: String, required: true, trim: true, maxlength: 1000 }
}, { timestamps: true });

const activitySchema = new mongoose.Schema({
  text: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
}, { _id: false });

const incidentSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 140 },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  service: { type: String, required: true, trim: true, maxlength: 80 },
  category: { type: String, enum: ['Database','API','Deployment','Network','Security','Performance','Other'], default: 'Other' },
  severity: { type: String, enum: ['Critical','High','Medium','Low'], default: 'Medium' },
  status: { type: String, enum: ['Open','In Progress','Resolved','Closed'], default: 'Open' },
  assignedTo: { type: String, trim: true, maxlength: 80, default: 'Unassigned' },
  slaDeadline: { type: Date, required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  comments: [commentSchema],
  activity: [activitySchema]
}, { timestamps: true });

module.exports = mongoose.model('Incident', incidentSchema);
