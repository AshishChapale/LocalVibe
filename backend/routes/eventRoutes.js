const express = require("express");
const router = express.Router();

const {
    getAllEvents,
    createEvent,
    getNearbyEvents,
    deleteEvent,
    updateEvent,
    getEventById,
    getMyEvents
} = require("../controllers/eventController");

const {
    updateRSVP,
    cancelRSVP,
    getAttendees,
    getMyRSVPStatus,
    getMyRSVPs
} = require("../controllers/rsvpController");

const {
    getRecommendedEvents
} = require("../controllers/recommendationController");

const { protect } = require("../middleware/authMiddleware");
// Static routes
router.get("/", getAllEvents);
router.get("/nearby", getNearbyEvents);
router.get("/my-events", protect, getMyEvents);
router.get("/my-rsvps", protect, getMyRSVPs);
router.get("/recommended", protect, getRecommendedEvents);


// RSVP routes
router.put("/:id/rsvp", protect, updateRSVP);
router.delete("/:id/rsvp", protect, cancelRSVP);
router.get("/:id/rsvp", protect, getMyRSVPStatus);
router.get("/:id/attendees", protect, getAttendees);


// Event CRUD routes
router.get("/:id", getEventById);
router.post("/", protect, createEvent);
router.patch("/:id", protect, updateEvent);
router.delete("/:id", protect, deleteEvent);


module.exports = router;