const User = require("../models/User");
const { sendResponse } = require("../utils/helpers");

// Get current user profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    sendResponse(res, 200, true, "Profile retrieved successfully", user);
  } catch (error) {
    console.error("Get profile error:", error);
    sendResponse(res, 500, false, `Failed to get profile: ${error.message}`);
  }
};

// Update user profile
const updateProfile = async (req, res) => {
  try {
    const updates = req.body;
    const userId = req.user._id;

    // Prevent updating sensitive fields
    delete updates.password;
    delete updates.email;
    delete updates.userType;

    const user = await User.findByIdAndUpdate(userId, updates, {
      new: true,
      runValidators: true,
    });

    sendResponse(res, 200, true, "Profile updated successfully", user);
  } catch (error) {
    console.error("Update profile error:", error);
    sendResponse(res, 500, false, `Failed to update profile: ${error.message}`);
  }
};

// Switch mode (driver only)
const switchMode = async (req, res) => {
  try {
    const { mode } = req.body;
    const user = req.user;

    if (user.userType !== "driver") {
      return sendResponse(res, 403, false, "Only drivers can switch modes");
    }

    if (!["passenger", "driver"].includes(mode)) {
      return sendResponse(
        res,
        400,
        false,
        'Invalid mode. Use "passenger" or "driver"'
      );
    }

    user.currentMode = mode;
    await user.save();

    sendResponse(res, 200, true, `Switched to ${mode} mode successfully`, user);
  } catch (error) {
    console.error("Switch mode error:", error);
    sendResponse(res, 500, false, `Failed to switch mode: ${error.message}`);
  }
};

// Update location
const updateLocation = async (req, res) => {
  try {
    const { latitude, longitude, address, city } = req.body;

    if (!latitude || !longitude) {
      return sendResponse(
        res,
        400,
        false,
        "Latitude and longitude are required"
      );
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        currentLocation: {
          coordinates: [longitude, latitude], // GeoJSON format
          address: address || "",
          city: city || "",
          lastUpdated: new Date(),
        },
      },
      { new: true }
    );

    sendResponse(
      res,
      200,
      true,
      "Location updated successfully",
      user.currentLocation
    );
  } catch (error) {
    console.error("Update location error:", error);
    sendResponse(res, 500, false, `Failed to update location: ${error.message}`);
  }
};

// Change password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user._id;

    const user = await User.findById(userId).select("+password");

    if (!user) {
      return sendResponse(res, 404, false, "User not found");
    }

    // Check current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return sendResponse(res, 401, false, "Invalid current password");
    }

    // Set new password (will be hashed by pre-save hook)
    user.password = newPassword;
    await user.save();

    sendResponse(res, 200, true, "Password changed successfully");
  } catch (error) {
    console.error("Change password error:", error);
    sendResponse(res, 500, false, `Failed to change password: ${error.message}`);
  }
};

// Add saved location
const addSavedLocation = async (req, res) => {
  try {
    const { name, address, latitude, longitude } = req.body;
    const userId = req.user._id;

    if (!name || !address || !latitude || !longitude) {
      return sendResponse(res, 400, false, "All location fields are required");
    }

    const user = await User.findById(userId);
    if (!user) {
      return sendResponse(res, 404, false, "User not found");
    }

    user.savedLocations.push({ name, address, latitude, longitude });
    await user.save();

    sendResponse(res, 200, true, "Location saved successfully", user.savedLocations);
  } catch (error) {
    console.error("Add saved location error:", error);
    sendResponse(res, 500, false, `Failed to add saved location: ${error.message}`);
  }
};

// Update saved location
const updateSavedLocation = async (req, res) => {
  try {
    const { locationId } = req.params;
    const { name, address, latitude, longitude } = req.body;
    const userId = req.user._id;

    const user = await User.findById(userId);
    if (!user) return sendResponse(res, 404, false, "User not found");

    const location = user.savedLocations.id(locationId);
    if (!location) return sendResponse(res, 404, false, "Location not found");

    if (name) location.name = name;
    if (address) location.address = address;
    if (latitude) location.latitude = latitude;
    if (longitude) location.longitude = longitude;

    await user.save();
    sendResponse(res, 200, true, "Location updated", user.savedLocations);
  } catch (error) {
    console.error("Update saved location error:", error);
    sendResponse(res, 500, false, `Failed to update location: ${error.message}`);
  }
};

// Delete saved location
const deleteSavedLocation = async (req, res) => {
  try {
    const { locationId } = req.params;
    const userId = req.user._id;

    const user = await User.findById(userId);
    if (!user) return sendResponse(res, 404, false, "User not found");

    user.savedLocations.pull(locationId);
    await user.save();

    sendResponse(res, 200, true, "Location deleted", user.savedLocations);
  } catch (error) {
    console.error("Delete saved location error:", error);
    sendResponse(res, 500, false, `Failed to delete location: ${error.message}`);
  }
};

// Update vehicle details
const updateVehicleDetails = async (req, res) => {
  try {
    const { vehicleModel, vehicleNumberPlate, vehicleColor, vehicleImage } = req.body;
    const userId = req.user._id;

    const user = await User.findById(userId);
    if (!user) {
      return sendResponse(res, 404, false, "User not found");
    }

    // Update fields if provided
    if (vehicleModel !== undefined) user.vehicleModel = vehicleModel;
    if (vehicleNumberPlate !== undefined) user.vehicleNumberPlate = vehicleNumberPlate;
    if (vehicleColor !== undefined) user.vehicleColor = vehicleColor;
    if (vehicleImage !== undefined) user.vehicleImage = vehicleImage;

    await user.save();

    // Sync to Vehicle model if exists
    const Vehicle = require("../models/Vehicle");
    const vehicle = await Vehicle.findOne({ driver: userId });
    
    if (vehicle) {
      if (vehicleModel !== undefined) vehicle.vehicleModel = vehicleModel;
      if (vehicleNumberPlate !== undefined) vehicle.vehicleNumberPlate = vehicleNumberPlate;
      if (vehicleColor !== undefined) vehicle.vehicleColor = vehicleColor;
      if (vehicleImage !== undefined && vehicleImage) {
        // Update first photo or add new one
        if (vehicle.vehiclePhotos.length > 0) {
          vehicle.vehiclePhotos[0] = vehicleImage;
        } else {
          vehicle.vehiclePhotos.push(vehicleImage);
        }
      }
      await vehicle.save();
    }

    sendResponse(res, 200, true, "Vehicle details updated successfully", {
      vehicleModel: user.vehicleModel,
      vehicleNumberPlate: user.vehicleNumberPlate,
      vehicleColor: user.vehicleColor,
      vehicleImage: user.vehicleImage
    });
  } catch (error) {
    console.error("Update vehicle details error:", error);
    sendResponse(res, 500, false, `Failed to update vehicle details: ${error.message}`);
  }
};

// Update official documents
const updateOfficialDocuments = async (req, res) => {
  try {
    const { cnicFrontImage, cnicBackImage, drivingLicenseImage } = req.body;
    const userId = req.user._id;

    const user = await User.findById(userId);
    if (!user) {
      return sendResponse(res, 404, false, "User not found");
    }

    if (cnicFrontImage !== undefined) user.cnicFrontImage = cnicFrontImage;
    if (cnicBackImage !== undefined) user.cnicBackImage = cnicBackImage;
    if (drivingLicenseImage !== undefined) user.drivingLicenseImage = drivingLicenseImage;

    await user.save();

    sendResponse(res, 200, true, "Documents updated successfully", {
      cnicFrontImage: user.cnicFrontImage,
      cnicBackImage: user.cnicBackImage,
      drivingLicenseImage: user.drivingLicenseImage
    });
  } catch (error) {
    console.error("Update documents error:", error);
    sendResponse(res, 500, false, `Failed to update documents: ${error.message}`);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  switchMode,
  updateLocation,
  changePassword,
  addSavedLocation,
  updateSavedLocation,
  deleteSavedLocation,
  updateVehicleDetails,
  updateOfficialDocuments,
};
