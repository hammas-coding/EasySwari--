const { sendResponse } = require("../utils/helpers");

const errorHandler = (err, req, res, next) => {
  console.error("Error:", err);

  // Mongoose validation error
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((val) => val.message);
    return sendResponse(res, 400, false, "Validation Error", errors);
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return sendResponse(res, 400, false, `${field} already exists`);
  }

  // JWT error
  if (err.name === "JsonWebTokenError") {
    return sendResponse(res, 401, false, "Invalid token");
  }

  // Default error
  sendResponse(res, 500, false, "Internal server error");
};

module.exports = errorHandler;
