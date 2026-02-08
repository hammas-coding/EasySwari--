const Booking = require("../models/Booking");
const Ride = require("../models/Ride");
const { sendResponse } = require("../utils/helpers");

// @desc    Book a ride
// @route   POST /api/bookings
// @access  Private (Passenger)
const bookRide = async (req, res) => {
  try {
    const { rideId, numSeats } = req.body;

    if (!rideId || !numSeats) {
      return sendResponse(res, 400, false, "Ride ID and number of seats are required");
    }

    const ride = await Ride.findById(rideId).populate("driver", "fullName");

    if (!ride) {
      return sendResponse(res, 404, false, "Ride not found");
    }

    if (ride.status !== "active") {
      return sendResponse(res, 400, false, "This ride is no longer available for booking");
    }

    if (ride.availableSeats < numSeats) {
      return sendResponse(res, 400, false, `Only ${ride.availableSeats} seats available`);
    }

    // Check if passenger is also the driver
    if (ride.driver._id.toString() === req.user._id.toString()) {
      return sendResponse(res, 400, false, "You cannot book your own ride");
    }

    // Create booking
    const totalPrice = ride.basePrice * numSeats;
    
    const booking = await Booking.create({
      ride: rideId,
      passenger: req.user._id,
      numSeats,
      totalPrice,
      status: "confirmed", // Auto-confirming for now, can be "pending" if driver needs to approve
    });

    // Update available seats in ride
    ride.availableSeats -= numSeats;
    await ride.save();

    await booking.populate([
        { path: "ride", populate: { path: "driver", select: "fullName phoneNumber" } },
        { path: "passenger", select: "fullName phoneNumber" }
    ]);

    sendResponse(res, 201, true, "Ride booked successfully", booking);
  } catch (error) {
    if (error.code === 11000) {
        return sendResponse(res, 400, false, "You already have an active booking for this ride");
    }
    console.error("Book ride error:", error);
    sendResponse(res, 500, false, `Failed to book ride: ${error.message}`);
  }
};

// @desc    Get my bookings (Summary for list)
// @route   GET /api/bookings/my-bookings
// @access  Private (Passenger)
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ passenger: req.user._id })
      .select("ride numSeats totalPrice status bookingDate") // Light fields
      .populate({
        path: "ride",
        select: "fromLocation toLocation departureTime basePrice status", // Summary ride fields
        populate: [
          { path: "driver", select: "fullName profilePicture" },
          { path: "vehicle", select: "vehicleModel vehicleNumberPlate" }
        ],
      })
      .sort({ createdAt: -1 });

    sendResponse(res, 200, true, "Bookings retrieved successfully", bookings);
  } catch (error) {
    console.error("Get bookings error:", error);
    sendResponse(res, 500, false, `Failed to get bookings: ${error.message}`);
  }
};

// @desc    Get booking details (Full details)
// @route   GET /api/bookings/:id
// @access  Private
const getBookingDetails = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate({
        path: "ride",
        populate: [
          { path: "driver", select: "fullName phoneNumber profilePicture rating" },
          { path: "vehicle", select: "vehicleModel vehicleNumberPlate vehicleYear vehicleColor vehicleType vehiclePhotos" }
        ],
      })
      .populate("passenger", "fullName phoneNumber profilePicture");

    if (!booking) {
      return sendResponse(res, 404, false, "Booking not found");
    }

    // Security check
    if (booking.passenger._id.toString() !== req.user._id.toString() && 
        booking.ride.driver._id.toString() !== req.user._id.toString()) {
      return sendResponse(res, 403, false, "Unauthorized access to this booking");
    }

    sendResponse(res, 200, true, "Booking details retrieved successfully", booking);
  } catch (error) {
    console.error("Get booking detail error:", error);
    sendResponse(res, 500, false, `Failed to get booking details: ${error.message}`);
  }
};

module.exports = {
  bookRide,
  getMyBookings,
  getBookingDetails,
};
