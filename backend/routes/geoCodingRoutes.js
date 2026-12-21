const express = require("express");
const { rateLimit } = require("express-rate-limit");
const {
    autocompleteAddress,
    reverseGeocode
} = require("../controllers/geoCodingController");
 const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

const geocodingLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 30,
    message: {
        message: "Too many address searches. Please try again later."
    }
});

router.get(
    "/autocomplete",
    protect,
    geocodingLimiter,
    autocompleteAddress
);
router.get(
    "/reverse",
    protect,
    geocodingLimiter,
    reverseGeocode
);

module.exports = router;