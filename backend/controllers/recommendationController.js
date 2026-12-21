const Event = require("../models/Event");
const RSVP = require("../models/RSVP");

const getRecommendedEvents = async (req, res) => {
    try {
        const { lat, lng, radius = 10 } = req.query;

        const latitude = Number(lat);
        const longitude = Number(lng);
        const distance = Number(radius);

        // 1. Validate location
        if (
            !lat || !lng ||
            !Number.isFinite(latitude) ||
            !Number.isFinite(longitude) ||
            !Number.isFinite(distance) ||
            Math.abs(latitude) > 90 ||
            Math.abs(longitude) > 180 ||
            distance <= 0 || distance > 100
        ) {
            return res.status(400).json({
                message: "Invalid coordinates or radius"
            });
        }

        const interests = req.user.interests || [];
        const now = new Date();

        // 2. Fetch user's RSVP history
        const history = await RSVP.find({
            user: req.user._id
        }).populate("event", "category");

        // 3. Calculate category preferences
        const categoryScores = {};

        for (const rsvp of history) {
            if (!rsvp.event) continue;

            const category = rsvp.event.category;
            const weight = rsvp.status === "Going" ? 2 : 1;

            categoryScores[category] =
                (categoryScores[category] || 0) + weight;
        }

        const maxCategoryScore = Math.max(
            1,
            ...Object.values(categoryScores)
        );

        // 4. Fetch nearby events with distance
        const events = await Event.aggregate([
            {
                $geoNear: {
                    near: {
                        type: "Point",
                        coordinates: [longitude, latitude]
                    },
                    distanceField: "distance",
                    maxDistance: distance * 1000,
                    spherical: true,
                    query: {
                        endDate: { $gte: now }
                    }
                }
            },
            { $limit: 200 }
        ]);

        // 5. Calculate recommendation scores
        const recommendations = events.map(event => {

            const interestScore =
                interests.includes(event.category) ? 40 : 0;

            const historyScore =
                ((categoryScores[event.category] || 0) /
                    maxCategoryScore) * 30;

            const distanceScore = Math.max(
                0,
                1 - event.distance / (distance * 1000)
            ) * 20;

            const daysUntilEvent = Math.max(
                0,
                (new Date(event.startDate) - now) /
                (1000 * 60 * 60 * 24)
            );

            const timingScore = Math.max(
                0,
                1 - daysUntilEvent / 30
            ) * 10;

            const score =
                interestScore +
                historyScore +
                distanceScore +
                timingScore;

            return {
                ...event,
                distanceKm: Number(
                    (event.distance / 1000).toFixed(2)
                ),
                recommendationScore: Number(score.toFixed(2)),
                matchesInterest: interests.includes(event.category)
            };
        });

        // 6. Sort by recommendation score
        recommendations.sort(
            (a, b) => b.recommendationScore - a.recommendationScore
        );

        // 7. Return top 10 events
        return res.status(200).json(
            recommendations.slice(0, 10)
        );

    } catch (error) {
        console.error("Recommendation error:", error.message);

        return res.status(500).json({
            message: "Unable to fetch recommendations"
        });
    }
};

module.exports = { getRecommendedEvents };