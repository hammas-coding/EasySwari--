const express = require("express");
const router = express.Router();
const {
  createRide,
  getDriverUpcomingRides,
  getDriverRideHistory,
  getDriverAllRides,
  getRideById,
  updateRide,
  cancelRide,
  searchRides,
} = require("../controllers/rideController");
const { protect } = require("../middleware/auth");

// All routes require authentication
router.use(protect);

// Create ride (Driver only)
router.post("/", createRide);

// Search available rides (Passenger)
router.post("/search", searchRides);

// Get driver's upcoming rides (Driver only)
router.get("/driver/upcoming", getDriverUpcomingRides);

// Get driver's ride history (Driver only)
router.get("/driver/history", getDriverRideHistory);

// Get all driver's rides (Driver only)
router.get("/driver/all", getDriverAllRides);

// Get single ride by ID
router.get("/:id", getRideById);

// Update ride (Driver only - own rides)
router.put("/:id", updateRide);

// Cancel ride (Driver only - own rides)
router.delete("/:id", cancelRide);

module.exports = router;
