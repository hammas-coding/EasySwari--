const express = require("express");
const router = express.Router();
const {
  getOrCreateVehicle,
  createVehicle,
  updateVehicle,
  deleteVehicle,
} = require("../controllers/vehicleController");
const { protect } = require("../middleware/auth");

// All routes require authentication
router.use(protect);

// Get or auto-create vehicle from User data
router.get("/my-vehicle", getOrCreateVehicle);

// Create new vehicle
router.post("/", createVehicle);

// Update vehicle
router.put("/:id", updateVehicle);

// Delete vehicle
router.delete("/:id", deleteVehicle);

module.exports = router;
