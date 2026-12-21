const mongoose = require("mongoose");
const RSVP = require("../models/RSVP");
const Event = require("../models/Event");


const updateRSVP = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body || {};

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid event ID"
            });
        }

        if (!["Going", "Interested"].includes(status)) {
            return res.status(400).json({
                message: "Invalid RSVP status"
            });
        }

        const event = await Event.findById(id);

        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        if (event.endDate <= new Date()) {
            return res.status(400).json({
                message: "This event has already ended"
            });
        }

        const rsvp = await RSVP.findOneAndUpdate(
            {
                user: req.user._id,
                event: id
            },
            {
                $set: { status }
            },
            {
                upsert: true,
                new: true,
                runValidators: true
            }
        );

        return res.status(200).json({
            success: true,
            message: "RSVP updated successfully",
            rsvp
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Concurrent RSVP request. Please retry."
            });
        }

        return res.status(500).json({
            message: "Unable to update RSVP"
        });
    }
};

const cancelRSVP = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid event ID"
            });
        }

        const rsvp = await RSVP.findOneAndDelete({
            user: req.user._id,
            event: id
        });

        if (!rsvp) {
            return res.status(404).json({
                message: "RSVP not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "RSVP cancelled successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Unable to cancel RSVP"
        });
    }
};
const getAttendees = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid event ID"
            });
        }

        const event = await Event.exists({ _id: id });

        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        const attendees = await RSVP.find({ event: id })
            .populate("user", "name")
            .select("user status");

        const going = attendees.filter(
            a => a.user && a.status === "Going"
        );

        const interested = attendees.filter(
            a => a.user && a.status === "Interested"
        );

        // Store followed user IDs in a Set
        const following = new Set(
            (req.user.following || []).map(
                id => id.toString()
            )
        );

        // Find followed users attending this event
        const friendsGoing = going.filter(
            attendee => following.has(
                attendee.user._id.toString()
            )
        );

        return res.status(200).json({
            goingCount: going.length,
            interestedCount: interested.length,
            going,
            interested,
            friendsGoingCount: friendsGoing.length,
            friendsGoing
        });

    } catch (error) {
        return res.status(500).json({
            message: "Unable to fetch attendees"
        });
    }
};

const getMyRSVPStatus = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid event ID"
            });
        }

        const rsvp = await RSVP.findOne({
            user: req.user._id,
            event: id
        });

        return res.status(200).json({
            status: rsvp ? rsvp.status : null
        });

    } catch (error) {
        return res.status(500).json({
            message: "Unable to fetch RSVP status"
        });
    }
};


const getMyRSVPs = async (req, res) => {
    try {
        const rsvps = await RSVP.find({
            user: req.user._id
        })
            .populate("event")
            .sort({ updatedAt: -1 });

        return res.status(200).json(
            rsvps.filter(rsvp => rsvp.event !== null)
        );

    } catch (error) {
        return res.status(500).json({
            message: "Unable to fetch your RSVPs"
        });
    }
};

module.exports = {
    updateRSVP,
    cancelRSVP,
    getAttendees,
    getMyRSVPStatus,
    getMyRSVPs
};