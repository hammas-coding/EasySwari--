const { body, validationResult } = require("express-validator");
const { sendResponse } = require("../utils/helpers");

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendResponse(res, 400, false, "Validation failed", errors.array());
  }
  next();
};

// Registration validation
const validateRegister = [
  body("fullName")
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Full name must be 2-50 characters"),
  body("email").trim().toLowerCase().isEmail().withMessage("Valid email required"),
  body("phoneNumber").notEmpty().withMessage("Phone number required"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  body("userType")
    .isIn(["passenger", "driver"])
    .withMessage("User type must be passenger or driver"),
  handleValidationErrors,
];

// Login validation
const validateLogin = [
  body("email").trim().toLowerCase().isEmail().withMessage("Valid email required"),
  body("password").notEmpty().withMessage("Password required"),
  handleValidationErrors,
];

module.exports = {
  validateRegister,
  validateLogin,
  handleValidationErrors,
};
