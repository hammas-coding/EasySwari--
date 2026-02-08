const express = require("express");
const {
  sendOTP,
  verifyOTP,
  resendOTP,
  forgotPassword,
  verifyResetOTP,
  resetPassword,
  login,
  getMe,
} = require("../controllers/authController");
const { validateLogin } = require("../middleware/validation");
const { protect } = require("../middleware/auth");

const router = express.Router();

// OTP-based registration flow
router.post("/send-otp", sendOTP);
router.post("/verify-otp", verifyOTP);
router.post("/resend-otp", resendOTP);

// Forgot Password flow
router.post("/forgot-password", forgotPassword);
router.post("/verify-reset-otp", verifyResetOTP);
router.post("/reset-password", resetPassword);

// Authentication
router.post("/login", validateLogin, login);

// Protected route
router.get("/me", protect, getMe);

module.exports = router;
