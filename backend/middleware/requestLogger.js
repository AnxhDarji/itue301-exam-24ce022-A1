function requestLogger(req, res, next) {
  const startTime = Date.now();
  const requestPath = req.path;

  res.on("finish", () => {
    const responseTime = Date.now() - startTime;
    console.log(
      `${req.method} ${requestPath} - ${res.statusCode} - ${responseTime}ms`,
    );
  });

  next();
}

module.exports = requestLogger;
