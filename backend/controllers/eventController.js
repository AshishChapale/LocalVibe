const Event = require("../models/Event");
const getDateRange = require("../utils/getDateRange");

// GET /api/events - Fetch all events
const getAllEvents = async (req, res) => {
    try {
        const events = await Event.find().sort({ startDate: 1 });
        res.status(200).json(events);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch events", error: error.message });
    }
};

// Create/api/events - create an event
const createEvent = async (req, res) => {
    try {
        console.log("Content-Type:", req.headers["content-type"]);
        console.log("Received body:", req.body);
        const event = await Event.create(req.body);

        res.status(201).json({
            success: true,
            message: "Event created successfully",
            event: event
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// getNearByEvents controller

const getNearbyEvents = async (req, res) => {
    try {
        const {
            lat,
            lng,
            radius = 5,
            category,
            dateFilter = "upcoming"
        } = req.query;

        const latitude = Number(lat);
        const longitude = Number(lng);
        const distance = Number(radius);

        if (
            !lat || !lng ||
            !Number.isFinite(latitude) ||
            !Number.isFinite(longitude) ||
            !Number.isFinite(distance) ||
            Math.abs(latitude) > 90 ||
            Math.abs(longitude) > 180 ||
            distance <= 0
        ) {
            return res.status(400).json({
                message: "Invalid coordinates or radius"
            });
        }

        const query = {
            location: {
                $near: {
                    $geometry: {
                        type: "Point",
                        coordinates: [Number(lng), Number(lat)]
                    },
                    $maxDistance: Number(radius) * 1000
                }
            }
        };
        if (category && category !== "All") {
            query.category = category;
        }

        const dateRange = getDateRange(dateFilter);

        query.endDate = {
            $gte: new Date()
        };

        if (dateRange) {
            query.startDate = {
                $lt: dateRange.end
            };

            query.endDate.$gt = dateRange.start;
        }

        const events = await Event.find(query);

        res.status(200).json(events);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    getAllEvents,
    createEvent,
    getNearbyEvents
};