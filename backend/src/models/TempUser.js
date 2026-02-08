const mongoose = require("mongoose");

const tempUserSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    fullName: {
      type: String,
      required: true,
    },
    phoneNumber: {
      type: String,
      required: true,
    },
    password: {
      type: String,
      required: true,
    },
    userType: {
      type: String,
      enum: ["passenger", "driver"],
      required: true,
    },
    profilePhoto: {
      type: String,
      default: null,
    },
    cnicFrontImage: {
      type: String,
      default: null,
    },
    cnicBackImage: {
      type: String,
      default: null,
    },
    vehicleModel: {
      type: String,
      default: null,
    },
    vehicleNumberPlate: {
      type: String,
      default: null,
    },
    otp: {
      type: String,
      required: true,
    },
    otpExpiration: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Auto-delete after 24 hours
tempUserSchema.index({ createdAt: 1 }, { expireAfterSeconds: 86400 });

module.exports = mongoose.model("TempUser", tempUserSchema);
