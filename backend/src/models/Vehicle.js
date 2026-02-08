const mongoose = require("mongoose");

const vehicleSchema = new mongoose.Schema(
  {
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // One vehicle per driver
    },
    vehicleModel: {
      type: String,
      required: [true, "Vehicle model is required"],
      trim: true,
    },
    vehicleNumberPlate: {
      type: String,
      required: [true, "Vehicle number plate is required"],
      unique: true,
      uppercase: true,
    },
    vehicleColor: {
      type: String,
      trim: true,
    },
    vehicleYear: {
      type: Number,
      min: [1990, "Vehicle year should be after 1990"],
      max: [new Date().getFullYear() + 1, "Invalid vehicle year"],
    },
    totalSeats: {
      type: Number,
      required: [true, "Total seats is required"],
      min: [1, "Minimum 1 seat required"],
      max: [8, "Maximum 8 seats allowed"],
    },
    vehicleType: {
      type: String,
      enum: ["car", "bike", "van", "suv"],
      default: "car",
    },
    vehiclePhotos: [String],
    isActive: { type: Boolean, default: true },
    isVerified: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Vehicle", vehicleSchema);
