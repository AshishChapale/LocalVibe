const mongoose = require("mongoose");
const Event = require("../models/Event");
const getDateRange = require("../utils/getDateRange");
const RSVP = require("../models/RSVP");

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
        const {
            title,
            description,
            startDate,
            endDate,
            location,
            address,
            category,
            price,
            image
        } = req.body || {};

        const start = new Date(startDate);
        const end = new Date(endDate);

        if (
            !startDate ||
            !endDate ||
            Number.isNaN(start.getTime()) ||
            Number.isNaN(end.getTime()) ||
            end <= start
        ) {
            return res.status(400).json({
                message: "Invalid event start or end date"
            });
        }

        const event = await Event.create({
            title,
            description,
            startDate,
            endDate,
            location,
            address,
            category,
            price,
            image,
            organizer: req.user._id,
            isFeatured: false
        });

        return res.status(201).json({
            success: true,
            message: "Event created successfully",
            event
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: "Unable to create event"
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
            dateFilter = "upcoming",
            search,
            priceType,
            maxPrice,
            featured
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
                        coordinates: [longitude, latitude]
                    },
                    $maxDistance: distance * 1000
                }
            }
        };
        if (category && category !== "All") {
            query.category = category;
        }
        // Keyword search
        if (typeof search === "string" && search.trim()) {

            const keyword = search.trim()
                .slice(0, 100)
                .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

            query.$or = [
                { title: { $regex: keyword, $options: "i" } },
                { description: { $regex: keyword, $options: "i" } },
                { address: { $regex: keyword, $options: "i" } }
            ];
        }

        // Price filtering
        if (priceType === "free") {
            query.price = 0;
        } else if (priceType === "paid") {
            query.price = { $gt: 0 };
        }

        // Maximum price
        if (maxPrice !== undefined) {
            const limit = Number(maxPrice);

            if (
                String(maxPrice).trim() === "" ||
                !Number.isFinite(limit) ||
                limit < 0
            ) {
                return res.status(400).json({
                    message: "Invalid maximum price"
                });
            }

            query.price = {
                ...(priceType === "paid" ? { $gt: 0 } : {}),
                ...(priceType === "free" ? { $eq: 0 } : {}),
                $lte: limit
            };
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

        if (featured === "true") {
            query.isFeatured = true;
        }

        const events = await Event.find(query);

        res.status(200).json(events);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const deleteEvent = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid event ID"
            });
        }

        const event = await Event.findById(id);

        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        if (event.organizer.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "You are not authorized to delete this event"
            });
        }

        await event.deleteOne();

        await RSVP.deleteMany({
            event: event._id
        });

        return res.status(200).json({
            success: true,
            message: "Event deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Unable to delete event"
        });
    }
};

const updateEvent = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid event ID"
            });
        }

        const event = await Event.findById(id);

        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        if (!event.organizer.equals(req.user._id)) {
            return res.status(403).json({
                message: "You are not authorized to update this event"
            });
        }

        const allowedFields = [
            "title",
            "description",
            "startDate",
            "endDate",
            "location",
            "address",
            "category",
            "price",
            "image"
        ];

        for (const field of allowedFields) {
            if (Object.hasOwn(req.body || {}, field)) {
                event[field] = req.body[field];
            }
        }

        if (event.endDate <= event.startDate) {
            return res.status(400).json({
                message: "End date must be after start date"
            });
        }

        await event.save();

        return res.status(200).json({
            success: true,
            message: "Event updated successfully",
            event
        });

    } catch (error) {
        if (error.name === "ValidationError" ||
            error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid event data"
            });
        }

        console.error(error.message);

        return res.status(500).json({
            message: "Unable to update event"
        });
    }
};

const getEventById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid event ID"
            });
        }

        const event = await Event.findById(id)
            .populate("organizer", "name");

        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        return res.status(200).json(event);

    } catch (error) {
        return res.status(500).json({
            message: "Unable to fetch event"
        });
    }
};

const getMyEvents = async (req, res) => {
    try {
        const events = await Event.find({
            organizer: req.user._id
        }).sort({ createdAt: -1 });

        return res.status(200).json(events);

    } catch (error) {
        return res.status(500).json({
            message: "Unable to fetch your events"
        });
    }
};


module.exports = {
    getAllEvents,
    createEvent,
    getNearbyEvents,
    deleteEvent,
    updateEvent,
    getEventById,
    getMyEvents
};