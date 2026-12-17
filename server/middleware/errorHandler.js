class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

const errorHandler = (error, req, res, next) => {
  void next;

  let statusCode = error.statusCode || error.status || 500;
  let message = error.message || "Internal server error";

  if (error.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${error.path || "identifier"} format`;
  } else if (error.name === "ValidationError") {
    statusCode = 400;
    const messages = Object.values(error.errors || {}).map((item) => item.message);
    message = messages.length > 0 ? messages.join(". ") : "Validation failed";
  } else if (error.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(error.keyPattern || {})[0] || "record";
    message = `A ${duplicateField} with this value already exists`;
  } else if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Invalid or expired authentication token";
  }

  if (statusCode >= 500) {
    console.error(`[Server Error] ${req.method} ${req.originalUrl}:`, error);
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = { AppError, notFoundHandler, errorHandler };
