function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  let status = 500;
  let message = "Internal server error.";

  if (error.name === "ValidationError") {
    status = 400;
    message = error.message;
  } else if (error.code === 11000) {
    status = 409;
    message = "A record with this value already exists.";
  } else if (error.name === "CastError") {
    status = 400;
    message = `Invalid value for ${error.path}.`;
  } else {
    console.error("Unexpected server error:", error);
  }

  return res.status(status).json({
    success: false,
    message,
  });
}

module.exports = errorHandler;
