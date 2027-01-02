import { AppError } from "../utils/http.js";

export function notFound(req, res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

export function errorHandler(err, req, res, next) {
  const status = err.status || (err.name === "MulterError" ? 400 : 500);
  if (status >= 500) {
    // Keep database/driver details in the server log, never in the public API response.
    console.error("[API ERROR]", {
      method: req.method,
      path: req.originalUrl,
      name: err.name,
      code: err.code,
      sqlMessage: err.sqlMessage,
      message: err.message,
      stack: err.stack,
    });
  }
  res.status(status).json({
    success: false,
    message: status === 500 ? "An unexpected server error occurred." : err.message,
    ...(err.details ? { details: err.details } : {}),
  });
}
