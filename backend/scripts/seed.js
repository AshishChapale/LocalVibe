require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const crypto = require("crypto");

const Event = require("../models/Event");
const User = require("../models/User");

const sampleEvents = [
    // Music
    ["Pune Live Music Night", "Music", "Koregaon Park, Pune", 18.5362, 73.8939, 499, 1, true],
    ["Acoustic Evening", "Music", "Viman Nagar, Pune", 18.5679, 73.9143, 199, 2, false],
    ["Weekend Jazz Festival", "Music", "Baner, Pune", 18.5590, 73.7868, 599, 4, true],
    ["Community Open Mic", "Music", "Kothrud, Pune", 18.5074, 73.8077, 0, 5, false],

    // Sports
    ["Morning Football Meetup", "Sports", "Hadapsar, Pune", 18.5089, 73.9259, 100, 1, false],
    ["Weekend Cricket Tournament", "Sports", "Shivajinagar, Pune", 18.5308, 73.8475, 200, 4, false],
    ["Community Yoga Session", "Sports", "Aundh, Pune", 18.5602, 73.8075, 0, 2, false],

    // Food
    ["Pune Street Food Festival", "Food", "FC Road, Pune", 18.5220, 73.8415, 0, 3, true],
    ["Organic Farmers Market", "Food", "Kalyani Nagar, Pune", 18.5482, 73.9033, 0, 1, false],
    ["Traditional Cooking Experience", "Food", "Katraj, Pune", 18.4575, 73.8677, 299, 6, false],

    // Art
    ["Weekend Art Exhibition", "Art", "Deccan, Pune", 18.5165, 73.8410, 0, 2, false],
    ["Photography Walk", "Art", "Shaniwar Wada, Pune", 18.5195, 73.8553, 149, 4, false],
    ["Creative Painting Session", "Art", "Magarpatta, Pune", 18.5158, 73.9272, 399, 5, false],

    // Community
    ["Neighborhood Cleanup Drive", "Community", "Swargate, Pune", 18.5018, 73.8636, 0, 1, false],
    ["Local Book Exchange", "Community", "Karve Nagar, Pune", 18.4898, 73.8213, 0, 3, false],
    ["Community Networking Meetup", "Community", "Pashan, Pune", 18.5380, 73.7957, 0, 6, false],

    // Technology
    ["Pune JavaScript Meetup", "Technology", "Hinjawadi, Pune", 18.5913, 73.7389, 0, 2, true],
    ["AI Developers Conference", "Technology", "Kharadi, Pune", 18.5515, 73.9348, 799, 4, true],
    ["Open Source Contribution Meetup", "Technology", "Shivajinagar, Pune", 18.5315, 73.8502, 0, 5, false],
    ["Cloud Computing Bootcamp", "Technology", "Wakad, Pune", 18.5987, 73.7634, 499, 7, false],

    // Workshops
    ["Web Development Workshop", "Workshops", "Viman Nagar, Pune", 18.5655, 73.9120, 299, 1, false],
    ["Pottery Making Workshop", "Workshops", "Koregaon Park, Pune", 18.5380, 73.8910, 599, 3, false],
    ["Public Speaking Workshop", "Workshops", "Kothrud, Pune", 18.5090, 73.8100, 0, 5, false],
    ["Resume and Interview Workshop", "Workshops", "Hadapsar, Pune", 18.5105, 73.9300, 199, 7, false]
];

async function seedDatabase() {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is missing");
        }

        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected");

        // Find or create a dedicated demo organizer
        const email = "seed-organizer@example.invalid";

        let organizer = await User.findOne({ email });

        if (!organizer) {
            const password = crypto.randomBytes(32).toString("hex");
            const hashedPassword = await bcrypt.hash(password, 12);

            organizer = await User.create({
                name: "LocalVibe Demo Organizer",
                email,
                password: hashedPassword,
                interests: [
                    "Technology",
                    "Music",
                    "Community"
                ]
            });
        }

        let inserted = 0;
        let updated = 0;

        for (const item of sampleEvents) {
            const [
                title,
                category,
                address,
                lat,
                lng,
                price,
                daysFromNow,
                isFeatured
            ] = item;

            // Generate upcoming dates at 5 PM IST
            const startDate = new Date();

            startDate.setUTCDate(
                startDate.getUTCDate() + daysFromNow
            );

            startDate.setUTCHours(11, 30, 0, 0);

            const endDate = new Date(
                startDate.getTime() + 3 * 60 * 60 * 1000
            );

            const result = await Event.updateOne(
                {
                    title,
                    organizer: organizer._id
                },
                {
                    $set: {
                        title,
                        description:
                            `Discover ${title} and connect with your local community. This is a sample event for demonstrating LocalVibe.`,
                        organizer: organizer._id,
                        category,
                        address,
                        location: {
                            type: "Point",
                            coordinates: [lng, lat]
                        },
                        startDate,
                        endDate,
                        price,
                        image: "",
                        isFeatured
                    }
                },
                {
                    upsert: true,
                    runValidators: true
                }
            );

            if (result.upsertedCount > 0) {
                inserted++;
            } else {
                updated++;
            }
        }

        console.log("Database seeded successfully!");
        console.log(`New events inserted: ${inserted}`);
        console.log(`Existing demo events updated: ${updated}`);
        console.log(`Total demo events: ${sampleEvents.length}`);

    } catch (error) {
        console.error("Seeding failed:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
        console.log("MongoDB disconnected");
    }
}

seedDatabase();