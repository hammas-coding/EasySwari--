const Ride = require("../models/Ride");
const User = require("../models/User");
const Vehicle = require("../models/Vehicle");
const { sendResponse } = require("../utils/helpers");


const createRide = async (req, res) => {
  try {
    const {
      vehicle,
      fromLocation,
      toLocation,
      travelType,
      bookingType,
      totalSeats,
      basePrice,
      departureTime,
      estimatedArrivalTime,
      description,
      allowBargaining,
      preferences,
    } = req.body;

    // Verify user is a driver
    if (req.user.currentMode !== "driver") {
      return sendResponse(res, 403, false, "Only drivers can create rides");
    }

    // Verify vehicle belongs to driver
    const vehicleDoc = await Vehicle.findOne({
      _id: vehicle,
      driver: req.user._id,
    });

    if (!vehicleDoc) {
      return sendResponse(res, 404, false, "Vehicle not found or doesn't belong to you");
    }

    // Create ride
    const ride = await Ride.create({
      driver: req.user._id,
      vehicle,
      fromLocation,
      toLocation,
      travelType,
      bookingType,
      totalSeats,
      availableSeats: totalSeats, // Initially all seats are available
      basePrice,
      departureTime,
      estimatedArrivalTime,
      description,
      allowBargaining,
      preferences,
      status: "active",
    });

    // Populate driver and vehicle details
    await ride.populate([
      { path: "driver", select: "fullName email phoneNumber profilePicture rating" },
      { path: "vehicle", select: "vehicleModel vehicleNumberPlate vehicleYear vehicleColor vehicleType" },
    ]);

    sendResponse(res, 201, true, "Ride created successfully", ride);
  } catch (error) {
    console.error("Create ride error:", error);
    sendResponse(res, 500, false, `Failed to create ride: ${error.message}`);
  }
};

// @desc    Get upcoming rides for driver
// @route   GET /api/rides/driver/upcoming
// @access  Private (Driver only)
const getDriverUpcomingRides = async (req, res) => {
  try {
    // Verify user is a driver
    if (req.user.currentMode !== "driver") {
      return sendResponse(res, 403, false, "Only drivers can access this endpoint");
    }

    const now = new Date();

    // Get rides that are active or started (upcoming or ongoing)
    const rides = await Ride.find({
      driver: req.user._id,
      status: { $in: ["active", "started"] },
    })
      .select("fromLocation toLocation departureTime basePrice availableSeats totalSeats status travelType bookingType vehicle")
      .populate("vehicle", "vehicleModel vehicleNumberPlate vehicleType")
      .sort({ departureTime: 1 }) // Sort by soonest first
      .lean();

    sendResponse(res, 200, true, "Upcoming rides fetched successfully", rides);
  } catch (error) {
    console.error("Get upcoming rides error:", error);
    sendResponse(res, 500, false, `Failed to fetch upcoming rides: ${error.message}`);
  }
};


const getDriverRideHistory = async (req, res) => {
  try {
    // Verify user is a driver
    if (req.user.currentMode !== "driver") {
      return sendResponse(res, 403, false, "Only drivers can access this endpoint");
    }

    const { status, sortBy = "recent", search } = req.query;
    const now = new Date();

    // Build query: Show completed or cancelled rides in history
    let query = {
      driver: req.user._id,
      status: { $in: ["completed", "cancelled"] },
    };

    // Filter by status if provided
    if (status && status !== "All") {
      query.status = status.toLowerCase();
    }

    // Search filter
    if (search) {
      query.$or = [
        { "fromLocation.address": { $regex: search, $options: "i" } },
        { "toLocation.address": { $regex: search, $options: "i" } },
        { "fromLocation.city": { $regex: search, $options: "i" } },
        { "toLocation.city": { $regex: search, $options: "i" } },
      ];
    }

    // Determine sort order
    let sortOption = {};
    switch (sortBy) {
      case "oldest":
        sortOption = { departureTime: 1 };
        break;
      case "price_low":
        sortOption = { basePrice: 1 };
        break;
      case "price_high":
        sortOption = { basePrice: -1 };
        break;
      case "recent":
      default:
        sortOption = { departureTime: -1 };
    }

    const rides = await Ride.find(query)
      .select("fromLocation toLocation departureTime basePrice availableSeats totalSeats status travelType bookingType vehicle")
      .populate("vehicle", "vehicleModel vehicleNumberPlate vehicleType")
      .sort(sortOption)
      .lean();

    sendResponse(res, 200, true, "Ride history fetched successfully", rides);
  } catch (error) {
    console.error("Get ride history error:", error);
    sendResponse(res, 500, false, `Failed to fetch ride history: ${error.message}`);
  }
};

// @desc    Get all rides for driver (upcoming + history)
// @route   GET /api/rides/driver/all
// @access  Private (Driver only)
const getDriverAllRides = async (req, res) => {
  try {
    // Verify user is a driver
    if (req.user.currentMode !== "driver") {
      return sendResponse(res, 403, false, "Only drivers can access this endpoint");
    }

    const rides = await Ride.find({ driver: req.user._id })
      .select("fromLocation toLocation departureTime basePrice availableSeats totalSeats status travelType bookingType vehicle")
      .populate("vehicle", "vehicleModel vehicleNumberPlate vehicleType")
      .sort({ departureTime: -1 })
      .lean();

    sendResponse(res, 200, true, "All rides fetched successfully", rides);
  } catch (error) {
    console.error("Get all rides error:", error);
    sendResponse(res, 500, false, `Failed to fetch rides: ${error.message}`);
  }
};

// @desc    Get single ride details
// @route   GET /api/rides/:id
// @access  Private
const getRideById = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id)
      .populate("driver", "fullName email phoneNumber profilePicture rating")
      .populate("vehicle", "vehicleModel vehicleNumberPlate vehicleYear vehicleColor vehicleType totalSeats vehiclePhotos")
      .lean();

    if (!ride) {
      return sendResponse(res, 404, false, "Ride not found");
    }

    // Passengers can view ride details, drivers can only view their own rides
    if (
      req.user.currentMode === "driver" &&
      ride.driver._id.toString() !== req.user._id.toString()
    ) {
      return sendResponse(res, 403, false, "You don't have access to this ride");
    }

    sendResponse(res, 200, true, "Ride fetched successfully", ride);
  } catch (error) {
    console.error("Get ride error:", error);
    sendResponse(res, 500, false, `Failed to fetch ride: ${error.message}`);
  }
};

// @desc    Update ride
// @route   PUT /api/rides/:id
// @access  Private (Driver only - own rides)
const updateRide = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);

    if (!ride) {
      return sendResponse(res, 404, false, "Ride not found");
    }

    // Check if user is the driver of this ride
    if (ride.driver.toString() !== req.user._id.toString()) {
      return sendResponse(res, 403, false, "You can only update your own rides");
    }

    // Don't allow updating completed or cancelled rides
    if (["completed", "cancelled"].includes(ride.status)) {
      return sendResponse(res, 400, false, "Cannot update completed or cancelled rides");
    }

    // Update allowed fields
    const allowedUpdates = [
      "totalSeats",
      "availableSeats",
      "basePrice",
      "departureTime",
      "estimatedArrivalTime",
      "description",
      "allowBargaining",
      "preferences",
      "status",
    ];

    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        ride[field] = req.body[field];
      }
    });

    await ride.save();

    await ride.populate([
      { path: "driver", select: "fullName email phoneNumber profilePicture rating" },
      { path: "vehicle", select: "vehicleModel vehicleNumberPlate vehicleYear vehicleColor vehicleType" },
    ]);

    sendResponse(res, 200, true, "Ride updated successfully", ride);
  } catch (error) {
    console.error("Update ride error:", error);
    sendResponse(res, 500, false, `Failed to update ride: ${error.message}`);
  }
};

// @desc    Cancel ride
// @route   DELETE /api/rides/:id
// @access  Private (Driver only - own rides)
const cancelRide = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);

    if (!ride) {
      return sendResponse(res, 404, false, "Ride not found");
    }

    // Check if user is the driver of this ride
    if (ride.driver.toString() !== req.user._id.toString()) {
      return sendResponse(res, 403, false, "You can only cancel your own rides");
    }

    // Don't allow cancelling already completed or cancelled rides
    if (["completed", "cancelled"].includes(ride.status)) {
      return sendResponse(res, 400, false, "Ride is already completed or cancelled");
    }

    ride.status = "cancelled";
    await ride.save();

    sendResponse(res, 200, true, "Ride cancelled successfully", ride);
  } catch (error) {
    console.error("Cancel ride error:", error);
    sendResponse(res, 500, false, `Failed to cancel ride: ${error.message}`);
  }
};

// @desc    Search available rides for passengers
// @route   POST /api/rides/search
// @access  Private (Passenger)
const searchRides = async (req, res) => {
  try {
    const { fromLat, fromLng, toLat, toLng, departureDate } = req.body;

    console.log("🔍 Search params:", { fromLat, fromLng, toLat, toLng, departureDate });

    // Validate required fields
    if (!fromLat || !fromLng || !toLat || !toLng) {
      return sendResponse(res, 400, false, "Pickup and dropoff coordinates are required");
    }

    // 100km radius for better coverage, especially for city-to-city rides
    // Convert to radians for $centerSphere (radius in radians = distance / earth radius)
    // Earth radius = 6378.1 km
    const maxDistanceKm = 100;
    const earthRadiusKm = 6378.1;
    const radiusInRadians = maxDistanceKm / earthRadiusKm;

    // Build base query
    const baseQuery = {
      status: "active",
      availableSeats: { $gt: 0 },
    };

    // Add departure date filter if provided
    if (departureDate) {
      const date = new Date(departureDate);
      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);
      
      baseQuery.departureTime = {
        $gte: date,
        $lt: nextDay
      };
    } else {
      // Show rides from the past 24 hours to now + future rides
      // This is more flexible and allows passengers to find recently posted rides
      const yesterday = new Date();
      yesterday.setHours(yesterday.getHours() - 24);
      baseQuery.departureTime = { $gte: yesterday };
    }



    // Get all active rides and filter manually by distance
    // We only select the specific fields needed for the ride cards to keep it fast
    const allActiveRides = await Ride.find(baseQuery)
      .select("fromLocation toLocation departureTime estimatedArrivalTime basePrice availableSeats totalSeats travelType bookingType status driver vehicle")
      .populate("driver", "fullName profilePicture rating")
      .populate("vehicle", "vehicleModel vehicleNumberPlate vehicleType")
      .lean();

    console.log(`📦 Retrieved ${allActiveRides.length} active rides for filtering`);

    // Helper function to calculate distance between two points using Haversine formula
    const calculateDistance = (lat1, lon1, lat2, lon2) => {
      const R = 6371; // Earth's radius in km
      const dLat = (lat2 - lat1) * Math.PI / 180;
      const dLon = (lon2 - lon1) * Math.PI / 180;
      const a = 
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c; // Distance in km
    };

    // Filter rides where either pickup or dropoff is within distance
    const rides = allActiveRides.filter(ride => {
      const rideFromLng = ride.fromLocation.coordinates[0];
      const rideFromLat = ride.fromLocation.coordinates[1];
      const rideToLng = ride.toLocation.coordinates[0];
      const rideToLat = ride.toLocation.coordinates[1];

      // Calculate distances
      const distanceFromPickup = calculateDistance(fromLat, fromLng, rideFromLat, rideFromLng);
      const distanceToDropoff = calculateDistance(toLat, toLng, rideToLat, rideToLng);

      // Match if either pickup or dropoff is within radius
      return distanceFromPickup <= maxDistanceKm || distanceToDropoff <= maxDistanceKm;
    });

    // Sort by departure time and limit to 50
    rides.sort((a, b) => new Date(a.departureTime) - new Date(b.departureTime));
    const limitedRides = rides.slice(0, 50);

    sendResponse(res, 200, true, `Found ${limitedRides.length} available rides`, limitedRides);
  } catch (error) {
    console.error("Search rides error:", error);
    sendResponse(res, 500, false, `Failed to search rides: ${error.message}`);
  }
};

module.exports = {
  createRide,
  getDriverUpcomingRides,
  getDriverRideHistory,
  getDriverAllRides,
  getRideById,
  updateRide,
  cancelRide,
  searchRides,
};
