const express = require("express");
const router = express.Router();

const {
    getAllEvents,
    createEvent,
    getNearbyEvents
} = require("../controllers/eventController");

router.post("/", createEvent);
router.get("/", getAllEvents);
router.get("/nearby", getNearbyEvents);

module.exports = router;