const mongoose = require("mongoose");

const rideSchema = new mongoose.Schema(
  {
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      required: true,
    },

    // Route Information
    fromLocation: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: [Number], // [longitude, latitude]
      address: { type: String, required: true },
      city: { type: String, required: true },
    },
    toLocation: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: [Number], // [longitude, latitude]
      address: { type: String, required: true },
      city: { type: String, required: true },
    },

    // Ride Categorization
    travelType: {
      type: String,
      enum: ["city_to_city", "in_city"],
      required: true,
    },
    bookingType: {
      type: String,
      enum: ["single", "pooling"],
      required: true,
    },

    // Seats & Pricing
    totalSeats: {
      type: Number,
      required: true,
      min: 1,
    },
    availableSeats: {
      type: Number,
      required: true,
    },
    basePrice: {
      type: Number,
      required: true,
      min: 0,
    },

    // Timing
    departureTime: {
      type: Date,
      required: true,
    },
    estimatedArrivalTime: {
      type: Date,
      required: true,
    },
    actualStartTime: Date,
    actualEndTime: Date,

    // Status
    status: {
      type: String,
      enum: ["active", "started", "completed", "cancelled"],
      default: "active",
    },

    // Additional Options
    description: {
      type: String,
      maxlength: 500,
    },
    allowBargaining: {
      type: Boolean,
      default: true,
    },

    // Preferences
    preferences: {
      smokingAllowed: { type: Boolean, default: false },
      petsAllowed: { type: Boolean, default: false },
      musicAllowed: { type: Boolean, default: true },
      acAvailable: { type: Boolean, default: true },
      luggageAllowed: { type: Boolean, default: true },
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient queries
rideSchema.index({ fromLocation: "2dsphere" });
rideSchema.index({ toLocation: "2dsphere" });
rideSchema.index({ status: 1, departureTime: 1 });

module.exports = mongoose.model("Ride", rideSchema);
