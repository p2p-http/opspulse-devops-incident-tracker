require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Incident = require('./models/Incident');

const hours = (h) => new Date(Date.now() + h * 36e5);

async function seed() {
  await connectDB();
  let demo = await User.findOne({ email: 'demo@opspulse.dev' });
  if (!demo) demo = await User.create({ name: 'Demo User', email: 'demo@opspulse.dev', password: 'Demo@123' });

  await Incident.deleteMany({ createdBy: demo._id });

  const samples = [
    ['Database connection pool exhausted','API requests are timing out because all DB connections are busy.','postgres-primary','Database','Critical','Open','Alice Johnson',hours(-2)],
    ['Payment API returning 502 errors','Checkout requests fail intermittently at the gateway.','payment-api','API','Critical','In Progress','Bob Smith',hours(3)],
    ['Deployment stuck in rollout','New release pods are not passing readiness checks.','checkout-service','Deployment','High','Open','Priya Nair',hours(10)],
    ['High latency in search service','Search p95 latency crossed 2 seconds after traffic spike.','search-api','Performance','High','In Progress','Rahul Verma',hours(30)],
    ['Unusual admin login attempts','Multiple failed admin logins from a new location.','auth-service','Security','Medium','Open','Sara Khan',hours(50)],
    ['Cache hit rate dropped','Redis hit rate fell below 40 percent, increasing DB load.','redis-cache','Performance','Medium','Open','Unassigned',hours(90)],
    ['DNS resolution failures in one region','Some users cannot resolve the API hostname.','edge-dns','Network','High','Resolved','Alice Johnson',hours(-30)],
    ['Disk usage warning on log server','Log volume reached 82 percent capacity.','log-server','Other','Low','Closed','Bob Smith',hours(-80)]
  ];

  for (const [title, description, service, category, severity, status, assignedTo, slaDeadline] of samples) {
    await Incident.create({
      title, description, service, category, severity, status, assignedTo, slaDeadline,
      createdBy: demo._id,
      comments: [{ author: assignedTo === 'Unassigned' ? 'Demo User' : assignedTo, text: 'Initial triage started. Checking the suggested first checks.' }],
      activity: [{ text: 'Incident created (seed)' }, { text: `Assigned to ${assignedTo}` }]
    });
  }

  console.log('Seed complete: demo user + 8 incidents');
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error('Seed failed:', err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
