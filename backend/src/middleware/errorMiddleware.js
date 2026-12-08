export function notFoundHandler(req, res, next) {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({
      success: false,
      message: `API endpoint not found: ${req.method} ${req.path}`
    });
  }
  next();
}

export function errorHandler(err, _req, res, _next) {
  const status = err.statusCode || err.status || 500;
  const message = status >= 500 ? 'Internal server error.' : err.message || 'Request failed.';
  if (status >= 500) {
    console.error('[CUEC API Error]', err);
  }
  res.status(status).json({
    success: false,
    message
  });
}
