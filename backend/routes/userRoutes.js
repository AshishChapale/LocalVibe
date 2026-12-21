const express = require("express");
const router = express.Router();

const {
    getProfile,
    updateInterests,
    followUser,
    unfollowUser,
    searchUsers,
    getFollowing
} = require("../controllers/userController");

const { protect } = require("../middleware/authMiddleware");

router.get("/profile", protect, getProfile);
router.patch("/interests", protect, updateInterests);

router.get("/search", protect, searchUsers);
router.get("/following", protect, getFollowing);

router.put("/:id/follow", protect, followUser);
router.delete("/:id/follow", protect, unfollowUser);

module.exports = router;