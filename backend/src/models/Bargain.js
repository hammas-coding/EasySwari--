const mongoose = require("mongoose");

const bargainSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
    },
    passenger: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    originalPrice: Number,
    proposedPrice: Number,
    finalPrice: Number,

    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "counter_offered"],
      default: "pending",
    },

    // Conversation
    messages: [
      {
        sender: {
          type: String,
          enum: ["passenger", "driver"],
        },
        message: String,
        price: Number,
        timestamp: { type: Date, default: Date.now },
      },
    ],

    resolvedAt: Date,
    resolvedBy: String,
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Bargain", bargainSchema);
