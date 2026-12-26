require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const incidentRoutes = require('./routes/incidentRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
app.use(cors({ origin: [process.env.CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'].filter(Boolean) }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'OK', service: 'OpsPulse API', timestamp: new Date().toISOString() }));
app.use('/api/auth', authRoutes);
app.use('/api/incidents', incidentRoutes);
app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 5000;
connectDB()
  .then(() => app.listen(port, () => console.log(`OpsPulse API running on http://localhost:${port}`)))
  .catch((err) => { console.error('Failed to start:', err.message); process.exit(1); });
