const User = require("../models/User");
const TempUser = require("../models/TempUser");
const PasswordReset = require("../models/PasswordReset");
const Vehicle = require("../models/Vehicle");
const { generateToken, sendResponse } = require("../utils/helpers");
const nodemailer = require("nodemailer");

const generateOTP = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

const sendOTPEmail = async (
  email,
  otp,
  subject = "Your Easy Sawari Verification Code"
) => {
  try {
    console.log(`📧 Sending OTP to ${email}: ${otp}`);

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    await transporter.verify();
    console.log("✅ Transporter verified");

    await transporter.sendMail({
      from: `"Easy Sawari" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: subject,
      html: `
        <div style="font-family: Arial; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #FFD700, #FFA500); padding: 20px; text-align: center; border-radius: 10px;">
            <h1 style="margin: 0; color: #000;">🚗 Easy Sawari</h1>
          </div>
          <div style="padding: 30px; background: #fff; border-radius: 10px; margin-top: 20px;">
            <h2>Verification Code</h2>
            <p>Your verification code is:</p>
            <div style="background: #fff9e6; border: 3px solid #FFD700; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; margin: 20px 0; border-radius: 10px;">
              ${otp}
            </div>
            <p><strong>Valid for 10 minutes</strong></p>
            <p style="color: #666; font-size: 14px;">If you didn't request this code, please ignore this email.</p>
          </div>
        </div>
      `,
    });

    console.log(`✅ OTP email sent successfully to ${email}`);
    return true;
  } catch (error) {
    console.log(`⚠️ Email sending failed: ${error.message}`);
    console.log(`📧 FALLBACK - OTP for ${email}: ${otp}`);
    return false;
  }
};

// REGISTRATION FUNCTIONS (existing)
const sendOTP = async (req, res) => {
  try {
    const { email, userData } = req.body;

    if (!email || !userData) {
      return sendResponse(res, 400, false, "Email and user data are required");
    }

    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      return sendResponse(res, 400, false, "Invalid email format");
    }

    const existingUser = await User.findOne({
      $or: [{ email: userData.email }, { phoneNumber: userData.phoneNumber }],
    });

    if (existingUser) {
      return sendResponse(
        res,
        400,
        false,
        "User already exists with this email or phone"
      );
    }

    const otp = generateOTP();
    const otpExpiration = new Date(Date.now() + 10 * 60000);

    await TempUser.findOneAndUpdate(
      { email: userData.email },
      {
        email: userData.email,
        fullName: userData.fullName,
        phoneNumber: userData.phoneNumber,
        password: userData.password,
        userType: userData.userType,
        profilePhoto: userData.profilePhoto?.uri || null,
        cnicFrontImage: userData.mediaFiles?.cnicFront?.uri || null,
        cnicBackImage: userData.mediaFiles?.cnicBack?.uri || null,
        vehicleModel: userData.vehicleModel || null,
        vehicleNumberPlate: userData.vehicleNumberPlate || null,
        otp,
        otpExpiration,
      },
      { upsert: true, new: true }
    );

    await sendOTPEmail(email, otp);

    console.log(`✅ OTP generated and stored for ${email}`);
    return sendResponse(res, 200, true, "OTP sent to your email");
  } catch (error) {
    console.log("⚠️ Send OTP error:", error.message);
    sendResponse(res, 500, false, "Failed to send OTP");
  }
};

const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return sendResponse(res, 400, false, "Email and OTP are required");
    }

    const tempUser = await TempUser.findOne({ email });

    if (!tempUser) {
      return sendResponse(res, 400, false, "OTP session not found");
    }

    if (tempUser.otp !== otp) {
      return sendResponse(res, 400, false, "Invalid OTP");
    }

    if (tempUser.otpExpiration < new Date()) {
      await TempUser.deleteOne({ email });
      return sendResponse(res, 400, false, "OTP has expired");
    }

    const user = await User.create({
      fullName: tempUser.fullName,
      email: tempUser.email,
      phoneNumber: tempUser.phoneNumber,
      password: tempUser.password,
      userType: tempUser.userType,
      profilePhoto: tempUser.profilePhoto,
      cnicFrontImage: tempUser.cnicFrontImage,
      cnicBackImage: tempUser.cnicBackImage,
      isVerified: true,
      isActive: true,
    });

    if (
      tempUser.userType === "driver" &&
      tempUser.vehicleModel &&
      tempUser.vehicleNumberPlate
    ) {
      const vehicle = await Vehicle.create({
        driver: user._id,
        vehicleModel: tempUser.vehicleModel,
        vehicleNumberPlate: tempUser.vehicleNumberPlate.toUpperCase(),
        totalSeats: 4,
      });

      // Update user with vehicle reference
      user.vehicle = vehicle._id;
      await user.save();
    }

    await TempUser.deleteOne({ email });

    const token = generateToken(user._id);
    const userResponse = await User.findById(user._id).select("-password");

    console.log(`✅ User registered: ${email}`);

    sendResponse(res, 201, true, "Account created successfully", {
      user: userResponse,
      token,
    });
  } catch (error) {
    console.log("⚠️ Verify OTP error:", error.message);

    if (error.code === 11000) {
      return sendResponse(res, 400, false, "User already exists");
    }

    sendResponse(res, 500, false, "Failed to verify OTP");
  }
};

const resendOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return sendResponse(res, 400, false, "Email is required");
    }

    const tempUser = await TempUser.findOne({ email });

    if (!tempUser) {
      return sendResponse(res, 400, false, "Registration session not found");
    }

    const otp = generateOTP();
    const otpExpiration = new Date(Date.now() + 10 * 60000);

    tempUser.otp = otp;
    tempUser.otpExpiration = otpExpiration;
    await tempUser.save();

    await sendOTPEmail(email, otp);

    console.log(`🔄 OTP resent to ${email}`);

    sendResponse(res, 200, true, "New OTP sent to your email");
  } catch (error) {
    console.log("⚠️ Resend OTP error:", error.message);
    sendResponse(res, 500, false, "Failed to resend OTP");
  }
};

// FORGOT PASSWORD FUNCTIONS (NEW)
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return sendResponse(res, 400, false, "Email is required");
    }

    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      return sendResponse(res, 400, false, "Invalid email format");
    }

    // Check if user exists
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return sendResponse(res, 404, false, "No account found with this email");
    }

    // Generate OTP
    const otp = generateOTP();
    const otpExpiration = new Date(Date.now() + 10 * 60000); // 10 minutes

    // Store in PasswordReset collection
    await PasswordReset.findOneAndUpdate(
      { email: email.toLowerCase() },
      {
        email: email.toLowerCase(),
        otp,
        otpExpiration,
        isVerified: false,
      },
      { upsert: true, new: true }
    );

    // Send OTP email
    await sendOTPEmail(email, otp, "Reset Your Easy Sawari Password");

    console.log(`✅ Password reset OTP sent to ${email}`);

    sendResponse(res, 200, true, "Password reset code sent to your email");
  } catch (error) {
    console.log("⚠️ Forgot password error:", error.message);
    sendResponse(res, 500, false, "Failed to send password reset code");
  }
};

const verifyResetOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return sendResponse(res, 400, false, "Email and OTP are required");
    }

    const resetRequest = await PasswordReset.findOne({
      email: email.toLowerCase(),
    });

    if (!resetRequest) {
      return sendResponse(res, 400, false, "No password reset request found");
    }

    if (resetRequest.otp !== otp) {
      return sendResponse(res, 400, false, "Invalid OTP");
    }

    if (resetRequest.otpExpiration < new Date()) {
      await PasswordReset.deleteOne({ email: email.toLowerCase() });
      return sendResponse(res, 400, false, "OTP has expired");
    }

    // Mark as verified
    resetRequest.isVerified = true;
    await resetRequest.save();

    console.log(`✅ Password reset OTP verified for ${email}`);

    sendResponse(res, 200, true, "OTP verified successfully");
  } catch (error) {
    console.log("⚠️ Verify reset OTP error:", error.message);
    sendResponse(res, 500, false, "Failed to verify OTP");
  }
};

const resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return sendResponse(
        res,
        400,
        false,
        "Email and new password are required"
      );
    }

    if (newPassword.length < 6) {
      return sendResponse(
        res,
        400,
        false,
        "Password must be at least 6 characters"
      );
    }

    // Check if OTP was verified
    const resetRequest = await PasswordReset.findOne({
      email: email.toLowerCase(),
    });

    if (!resetRequest) {
      return sendResponse(res, 400, false, "No password reset request found");
    }

    if (!resetRequest.isVerified) {
      return sendResponse(res, 400, false, "Please verify OTP first");
    }

    if (resetRequest.otpExpiration < new Date()) {
      await PasswordReset.deleteOne({ email: email.toLowerCase() });
      return sendResponse(res, 400, false, "Reset session has expired");
    }

    // Update user password
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return sendResponse(res, 404, false, "User not found");
    }

    user.password = newPassword; // Will be hashed by pre-save hook
    await user.save();

    // Delete reset request
    await PasswordReset.deleteOne({ email: email.toLowerCase() });

    console.log(`✅ Password reset successful for ${email}`);

    sendResponse(res, 200, true, "Password reset successfully");
  } catch (error) {
    console.log("⚠️ Reset password error:", error.message);
    sendResponse(res, 500, false, "Failed to reset password");
  }
};

// LOGIN & PROFILE (existing)
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendResponse(res, 400, false, "Email and password are required");
    }

    const user = await User.findOne({
      $or: [{ email }, { phoneNumber: email }],
    }).select("+password");

    if (!user) {
      return sendResponse(res, 401, false, "Invalid email or password");
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return sendResponse(res, 401, false, "Invalid email or password");
    }

    if (!user.isVerified) {
      return sendResponse(res, 401, false, "Please verify your email first");
    }

    if (!user.isActive) {
      return sendResponse(res, 401, false, "Account is deactivated");
    }

    if (user.isBlocked) {
      return sendResponse(res, 401, false, "Account is blocked");
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id);
    const userResponse = user.toObject();
    delete userResponse.password;

    if (user.userType === "driver") {
      const vehicle = await Vehicle.findOne({ driver: user._id });
      userResponse.vehicle = vehicle;
    }

    console.log(`✅ User logged in: ${email}`);

    sendResponse(res, 200, true, "Login successful", {
      user: userResponse,
      token,
    });
  } catch (error) {
    console.log("⚠️ Login error:", error.message);
    sendResponse(res, 500, false, "Login failed");
  }
};

const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return sendResponse(res, 404, false, "User not found");
    }

    if (user.userType === "driver") {
      const vehicle = await Vehicle.findOne({ driver: user._id });
      const userResponse = user.toObject();
      userResponse.vehicle = vehicle;
      return sendResponse(res, 200, true, "Profile retrieved", userResponse);
    }

    sendResponse(res, 200, true, "Profile retrieved", user);
  } catch (error) {
    console.log("⚠️ Get profile error:", error.message);
    sendResponse(res, 500, false, "Failed to get profile");
  }
};

module.exports = {
  sendOTP,
  verifyOTP,
  resendOTP,
  forgotPassword,
  verifyResetOTP,
  resetPassword,
  login,
  getMe,
};
