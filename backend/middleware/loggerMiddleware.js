/**
 * 1. Logging Middleware
 * Logs HTTP method, URL, request timestamp, response status, and execution time.
 */
const loggerMiddleware = (req, res, next) => {
  const startTime = Date.now();
  const requestTime = new Date().toISOString();

  res.on('finish', () => {
    const durationMs = Date.now() - startTime;
    console.log(
      `[${requestTime}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${durationMs}ms)`
    );
  });

  next();
};

module.exports = loggerMiddleware;
