const logger = require('../services/logger');

// Global error handler middleware
const errorHandler = (err, req, res, next) => {
  logger.error('Unhandled error:', err);

  // Multer errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    logger.warn('File too large upload attempt', { ip: req.ip, filename: err.field });
    return res.status(413).json({
      success: false,
      message: 'File too large',
      details: 'Maximum file size is 1MB'
    });
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    logger.warn('Unexpected file field upload attempt', { ip: req.ip, field: err.field });
    return res.status(400).json({
      success: false,
      message: 'Unexpected file field',
      details: 'Use "file" as the field name for file uploads'
    });
  }

  // Default error response
  logger.error('Internal server error', { ip: req.ip, error: err.message });
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    data: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
};

module.exports = errorHandler;