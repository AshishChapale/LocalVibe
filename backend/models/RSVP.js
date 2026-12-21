const mongoose = require("mongoose");

const rsvpSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        event: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Event",
            required: true
        },

        status: {
            type: String,
            enum: ["Going", "Interested"],
            required: true
        }
    },
    {
        timestamps: true
    }
);

rsvpSchema.index(
    { user: 1, event: 1 },
    { unique: true }
);

rsvpSchema.index({ event: 1, status: 1 });

module.exports = mongoose.model("RSVP", rsvpSchema);