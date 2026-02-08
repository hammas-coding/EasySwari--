const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { sendResponse } = require("../utils/helpers");

// Protect routes
const protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return sendResponse(res, 401, false, "Access denied. No token provided");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      return sendResponse(res, 401, false, "User not found");
    }

    if (!user.isActive) {
      return sendResponse(res, 401, false, "Account is deactivated");
    }

    req.user = user;
    next();
  } catch (error) {
    return sendResponse(res, 401, false, "Invalid token");
  }
};

// Check if user is driver
const isDriver = (req, res, next) => {
  if (req.user.currentMode !== "driver") {
    return sendResponse(res, 403, false, "Driver access required");
  }
  next();
};

// Check if user is passenger
const isPassenger = (req, res, next) => {
  if (req.user.currentMode !== "passenger") {
    return sendResponse(res, 403, false, "Passenger access required");
  }
  next();
};

module.exports = { protect, isDriver, isPassenger };
