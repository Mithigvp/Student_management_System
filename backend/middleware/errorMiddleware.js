// Runs when no route matches
const notFound = (req, res, next) => {
  const err = new Error(`Route not found: ${req.originalUrl}`);
  err.statusCode = 404;
  next(err);
};

// Central error handler: converts any error into a clean JSON response
const errorHandler = (err, req, res, next) => {
  // Status can come from err.statusCode (httpError) or res.status() set by older controllers
  let status = err.statusCode || (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500);
  let message = err.message || "Server error";

  // Mongoose validation error (e.g. missing required field)
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: errors.join(", "), errors });
  }

  // Invalid ObjectId
  if (err.name === "CastError") {
    status = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // Duplicate key (unique index)
  if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyValue || {})[0] || "field";
    message = `A record with this ${field} already exists`;
  }

  // Malformed JSON body
  if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Invalid JSON in request body";
  }

  // Do not leak internals for unexpected errors in production
  if (status === 500) {
    console.error(err);
    if (process.env.NODE_ENV === "production") message = "Server error";
  }

  res.status(status).json({ success: false, message });
};

module.exports = { notFound, errorHandler };
