const AppError = require("../errors/AppError");

const errorHandler = (err, req, res, next) => {
  if (err?.code === "P2002") {
    return res.status(409).json({
      error: "Conflict",
      message: "A unique field already exists",
    });
  }

  const statusCode = err.statusCode || 500;
  const isAppError = err instanceof AppError;

  res.status(statusCode).json({
    error: isAppError ? "RequestError" : "ServerError",
    message: isAppError ? err.message : "Unexpected error occurred",
  });
};

module.exports = errorHandler;
