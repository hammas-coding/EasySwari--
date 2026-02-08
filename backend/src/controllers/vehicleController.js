const Vehicle = require("../models/Vehicle");
const User = require("../models/User");
const { sendResponse } = require("../utils/helpers");

// @desc    Get or create vehicle for driver
// @route   GET /api/vehicles/my-vehicle
// @access  Private (Driver only)
const getOrCreateVehicle = async (req, res) => {
  try {
    const userId = req.user._id;

    // Check if user already has a vehicle reference
    let vehicle = await Vehicle.findOne({ driver: userId });

    // If no vehicle exists, create one from User model data
    if (!vehicle && req.user.vehicleModel) {
      vehicle = await Vehicle.create({
        driver: userId,
        vehicleModel: req.user.vehicleModel,
        vehicleNumberPlate: req.user.vehicleNumberPlate || "NOT-SET",
        vehicleColor: req.user.vehicleColor,
        totalSeats: 4, // Default value
        vehicleType: "car", // Default value
        vehiclePhotos: req.user.vehicleImage ? [req.user.vehicleImage] : [],
      });

      // Update user with vehicle reference
      await User.findByIdAndUpdate(userId, { vehicle: vehicle._id });
    }

    if (!vehicle) {
      return sendResponse(res, 404, false, "No vehicle found. Please add vehicle details in your profile.");
    }

    sendResponse(res, 200, true, "Vehicle retrieved successfully", vehicle);
  } catch (error) {
    console.error("Get or create vehicle error:", error);
    sendResponse(res, 500, false, "Failed to get vehicle");
  }
};

// @desc    Create new vehicle
// @route   POST /api/vehicles
// @access  Private (Driver only)
const createVehicle = async (req, res) => {
  try {
    const {
      vehicleModel,
      vehicleNumberPlate,
      vehicleColor,
      vehicleYear,
      totalSeats,
      vehicleType,
      vehiclePhotos,
    } = req.body;

    // Check if driver already has a vehicle
    let vehicle = await Vehicle.findOne({ driver: req.user._id });

    if (vehicle) {
      // If vehicle exists, update it instead of rejecting (upsert pattern)
      if (vehicleModel !== undefined) vehicle.vehicleModel = vehicleModel;
      if (vehicleNumberPlate !== undefined) vehicle.vehicleNumberPlate = vehicleNumberPlate;
      if (vehicleColor !== undefined) vehicle.vehicleColor = vehicleColor;
      if (vehicleYear !== undefined) vehicle.vehicleYear = vehicleYear;
      if (totalSeats !== undefined) vehicle.totalSeats = totalSeats;
      if (vehicleType !== undefined) vehicle.vehicleType = vehicleType;
      if (vehiclePhotos !== undefined) vehicle.vehiclePhotos = vehiclePhotos;

      await vehicle.save();

      // Sync to User model for backward compatibility
      await User.findByIdAndUpdate(req.user._id, {
        vehicleModel: vehicle.vehicleModel,
        vehicleNumberPlate: vehicle.vehicleNumberPlate,
        vehicleColor: vehicle.vehicleColor,
        vehicleImage: vehicle.vehiclePhotos?.[0] || null,
      });

      return sendResponse(res, 200, true, "Vehicle updated successfully", vehicle);
    }

    // Create new vehicle if none exists
    vehicle = await Vehicle.create({
      driver: req.user._id,
      vehicleModel,
      vehicleNumberPlate,
      vehicleColor,
      vehicleYear,
      totalSeats: totalSeats || 4,
      vehicleType: vehicleType || "car",
      vehiclePhotos: vehiclePhotos || [],
    });

    // Update user with vehicle reference
    await User.findByIdAndUpdate(req.user._id, { vehicle: vehicle._id });

    // Also sync to User model details for backward compatibility
    await User.findByIdAndUpdate(req.user._id, {
      vehicleModel,
      vehicleNumberPlate,
      vehicleColor,
      vehicleImage: vehiclePhotos?.[0] || null,
    });

    sendResponse(res, 201, true, "Vehicle created successfully", vehicle);
  } catch (error) {
    console.error("Create vehicle error:", error);
    sendResponse(res, 500, false, "Failed to create vehicle", error.message);
  }
};

// @desc    Update vehicle
// @route   PUT /api/vehicles/:id
// @access  Private (Driver only - own vehicle)
const updateVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      return sendResponse(res, 404, false, "Vehicle not found");
    }

    // Check ownership
    if (vehicle.driver.toString() !== req.user._id.toString()) {
      return sendResponse(res, 403, false, "You can only update your own vehicle");
    }

    const {
      vehicleModel,
      vehicleNumberPlate,
      vehicleColor,
      vehicleYear,
      totalSeats,
      vehicleType,
      vehiclePhotos,
    } = req.body;

    // Update vehicle
    if (vehicleModel !== undefined) vehicle.vehicleModel = vehicleModel;
    if (vehicleNumberPlate !== undefined) vehicle.vehicleNumberPlate = vehicleNumberPlate;
    if (vehicleColor !== undefined) vehicle.vehicleColor = vehicleColor;
    if (vehicleYear !== undefined) vehicle.vehicleYear = vehicleYear;
    if (totalSeats !== undefined) vehicle.totalSeats = totalSeats;
    if (vehicleType !== undefined) vehicle.vehicleType = vehicleType;
    if (vehiclePhotos !== undefined) vehicle.vehiclePhotos = vehiclePhotos;

    await vehicle.save();

    // Sync to User model for backward compatibility
    const userUpdate = {};
    if (vehicleModel !== undefined) userUpdate.vehicleModel = vehicleModel;
    if (vehicleNumberPlate !== undefined) userUpdate.vehicleNumberPlate = vehicleNumberPlate;
    if (vehicleColor !== undefined) userUpdate.vehicleColor = vehicleColor;
    if (vehiclePhotos?.[0]) userUpdate.vehicleImage = vehiclePhotos[0];

    if (Object.keys(userUpdate).length > 0) {
      await User.findByIdAndUpdate(req.user._id, userUpdate);
    }

    sendResponse(res, 200, true, "Vehicle updated successfully", vehicle);
  } catch (error) {
    console.error("Update vehicle error:", error);
    sendResponse(res, 500, false, `Failed to update vehicle: ${error.message}`);
  }
};

// @desc    Delete vehicle
// @route   DELETE /api/vehicles/:id
// @access  Private (Driver only - own vehicle)
const deleteVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      return sendResponse(res, 404, false, "Vehicle not found");
    }

    // Check ownership
    if (vehicle.driver.toString() !== req.user._id.toString()) {
      return sendResponse(res, 403, false, "You can only delete your own vehicle");
    }

    await vehicle.deleteOne();

    // Remove vehicle reference from user
    await User.findByIdAndUpdate(req.user._id, { vehicle: null });

    sendResponse(res, 200, true, "Vehicle deleted successfully");
  } catch (error) {
    console.error("Delete vehicle error:", error);
    sendResponse(res, 500, false, `Failed to delete vehicle: ${error.message}`);
  }
};

module.exports = {
  getOrCreateVehicle,
  createVehicle,
  updateVehicle,
  deleteVehicle,
};
