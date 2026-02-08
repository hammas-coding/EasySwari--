const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    // Basic Information
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      maxlength: [50, "Full name cannot exceed 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true, // This already creates an index
      lowercase: true,
      trim: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        "Please enter a valid email",
      ],
    },
    phoneNumber: {
      type: String,
      required: [true, "Phone number is required"],
      unique: true, // This already creates an index
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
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
    drivingLicenseImage: {
      type: String,
      default: null,
    },

    // OTP Fields for Email Verification
    otp: {
      type: String,
      default: null,
    },
    otpExpiration: {
      type: Date,
      default: null,
    },

    // Vehicle Information (stored temporarily until verification)
    vehicleModel: {
      type: String,
      default: null,
    },
    vehicleNumberPlate: {
      type: String,
      default: null,
    },
    vehicleColor: {
      type: String,
      default: null,
    },
    vehicleImage: {
      type: String,
      default: null,
    },

    // Vehicle Reference (for scalable vehicle management)
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      default: null,
    },

    // User Type Management
    userType: {
      type: String,
      enum: ["passenger", "driver"],
      required: [true, "User type is required"],
    },
    currentMode: {
      type: String,
      enum: ["passenger", "driver"],
      default: function () {
        return this.userType;
      },
    },
    canSwitchMode: {
      type: Boolean,
      default: function () {
        return this.userType === "driver";
      },
    },

    // Driver Specific
    cnic: {
      type: String,
      sparse: true,
      match: [
        /^[0-9]{5}-[0-9]{7}-[0-9]$/,
        "Please enter valid CNIC format (12345-1234567-1)",
      ],
    },
    isVerified: {
      type: Boolean,
      default: false,
    },

    // Location for ride matching
    currentLocation: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number],
        default: [0, 0],
      },
      address: {
        type: String,
        default: "",
      },
      city: {
        type: String,
        default: "",
      },
      lastUpdated: {
        type: Date,
        default: Date.now,
      },
    },

    // Saved Locations
    savedLocations: [{
      name: { type: String, required: true },
      address: { type: String, required: true },
      latitude: { type: Number, required: true },
      longitude: { type: Number, required: true }
    }],

    // Driver Performance Stats
    driverStats: {
      totalRides: { type: Number, default: 0 },
      completedRides: { type: Number, default: 0 },
      cancelledRides: { type: Number, default: 0 },
      acceptanceRate: { type: Number, default: 0 },
      averageRating: { type: Number, default: 0 },
      totalRatings: { type: Number, default: 0 },
      yearsExperience: { type: Number, default: 0 },
    },

    // Account Status
    isActive: { type: Boolean, default: true },
    isBlocked: { type: Boolean, default: false },
    lastLogin: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

// Indexes - ONLY declare indexes that are NOT already unique
userSchema.index({ currentLocation: "2dsphere" }); // For geospatial queries
userSchema.index({ otp: 1 }); // For fast OTP lookups
// REMOVED: userSchema.index({ email: 1 }); - Already created by unique: true
// REMOVED: userSchema.index({ phoneNumber: 1 }); - Already created by unique: true

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Update driver stats
userSchema.methods.updateDriverStats = function () {
  if (this.driverStats.totalRides > 0) {
    this.driverStats.acceptanceRate = Math.round(
      (this.driverStats.completedRides / this.driverStats.totalRides) * 100
    );
  }
};

// Method to check if OTP is valid
userSchema.methods.isOTPValid = function () {
  return this.otp && this.otpExpiration && this.otpExpiration > new Date();
};

// Method to clear OTP
userSchema.methods.clearOTP = function () {
  this.otp = null;
  this.otpExpiration = null;
};

module.exports = mongoose.model("User", userSchema);
