function notFoundHandler(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, req, res, _next) {
  const isProduction = process.env.NODE_ENV === 'production';

  // Mongoose invalid ObjectId / CastError
  if (err.name === 'CastError') {
    return res.status(400).json({
      message: `Invalid identifier for ${err.path || 'resource'}.`,
    });
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors || {}).map((e) => e.message);
    return res.status(400).json({
      message: errors[0] || 'Validation failed.',
      errors,
    });
  }

  // MongoDB duplicate-key error
  if (err.code === 11000) {
    const duplicateField = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({
      message: `Duplicate value for ${duplicateField}.`,
    });
  }

  const statusCode = err.statusCode || err.status || 500;
  const response = {
    message:
      statusCode >= 500 && isProduction
        ? 'Internal server error.'
        : err.message || 'Internal server error.',
  };

  if (!isProduction && err.stack) {
    response.stack = err.stack;
  }

  return res.status(statusCode).json(response);
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
