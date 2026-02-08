const express = require("express");
const {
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
} = require("../controllers/userController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);
router.put("/vehicle", protect, updateVehicleDetails);
router.put("/documents", protect, updateOfficialDocuments);
router.put("/switch-mode", protect, switchMode);
router.put("/location", protect, updateLocation);
router.put("/change-password", protect, changePassword);
router.post("/saved-locations", protect, addSavedLocation);
router.put("/saved-locations/:locationId", protect, updateSavedLocation);
router.delete("/saved-locations/:locationId", protect, deleteSavedLocation);

module.exports = router;
