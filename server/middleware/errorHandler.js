function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.name === 'ValidationError' ? 400 : err.code === 11000 ? 409 : 500;
  const message = err.code === 11000 ? 'Email already registered' : err.message || 'Server error';
  res.status(status).json({ message });
}

module.exports = { notFound, errorHandler };
