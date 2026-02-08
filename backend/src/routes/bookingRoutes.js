const express = require("express");
const router = express.Router();
const { bookRide, getMyBookings, getBookingDetails } = require("../controllers/bookingController");
const { protect } = require("../middleware/auth");

router.use(protect);

router.post("/", bookRide);
router.get("/my-bookings", getMyBookings);
router.get("/:id", getBookingDetails);

module.exports = router;
