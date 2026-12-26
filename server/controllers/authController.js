const jwt = require('jsonwebtoken');
const User = require('../models/User');

function sendToken(res, user, status = 200) {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.status(status).json({ token, user: { id: user._id, name: user.name, email: user.email } });
}

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required' });
    if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
    const user = await User.create({ name, email, password });
    sendToken(res, user, 201);
  } catch (e) { next(e); }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: String(email || '').toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(password || ''))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    sendToken(res, user);
  } catch (e) { next(e); }
}

async function demo(req, res, next) {
  try {
    let user = await User.findOne({ email: 'demo@opspulse.dev' });
    if (!user) user = await User.create({ name: 'Demo User', email: 'demo@opspulse.dev', password: 'Demo@123' });
    sendToken(res, user);
  } catch (e) { next(e); }
}

function me(req, res) {
  res.json({ user: { id: req.user._id, name: req.user.name, email: req.user.email } });
}

module.exports = { register, login, demo, me };
