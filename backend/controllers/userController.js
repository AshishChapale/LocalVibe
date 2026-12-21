const mongoose = require("mongoose");
const User = require("../models/User");

const getProfile = async (req, res) => {
    return res.status(200).json({
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        interests: req.user.interests
    });
};

const followUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        if (req.user._id.equals(id)) {
            return res.status(400).json({
                message: "You cannot follow yourself"
            });
        }

        const targetUser = await User.exists({ _id: id });

        if (!targetUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        await User.findByIdAndUpdate(req.user._id, {
            $addToSet: { following: id }
        });

        return res.status(200).json({
            success: true,
            message: "User followed successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Unable to follow user"
        });
    }
};
const unfollowUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        await User.findByIdAndUpdate(req.user._id, {
            $pull: { following: id }
        });

        return res.status(200).json({
            success: true,
            message: "User unfollowed successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Unable to unfollow user"
        });
    }
};


const updateInterests = async (req, res) => {
    try {
        const { interests } = req.body || {};

        const allowedCategories = [
            "Music",
            "Sports",
            "Food",
            "Art",
            "Community",
            "Technology",
            "Workshops"
        ];

        if (
            !Array.isArray(interests) ||
            !interests.every(
                interest => allowedCategories.includes(interest)
            )
        ) {
            return res.status(400).json({
                message: "Invalid interests"
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            {
                $set: {
                    interests: [...new Set(interests)]
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Interests updated successfully",
            interests: user.interests
        });

    } catch (error) {
        return res.status(500).json({
            message: "Unable to update interests"
        });
    }
};
const searchUsers = async (req, res) => {
    try {
        const { search } = req.query;

        if (
            typeof search !== "string" ||
            search.trim().length < 2 ||
            search.length > 100
        ) {
            return res.status(400).json({
                message: "Enter a valid search term"
            });
        }

        const keyword = search.trim().replace(
            /[.*+?^${}()|[\]\\]/g, "\\$&"
        );

        const users = await User.find({
            _id: { $ne: req.user._id },
            name: { $regex: keyword, $options: "i" }
        })
        .select("name")
        .limit(20);

        const following = new Set(
            (req.user.following || []).map(id => id.toString())
        );

        const results = users.map(user => ({
            id: user._id,
            name: user.name,
            isFollowing: following.has(user._id.toString())
        }));

        return res.status(200).json(results);

    } catch (error) {
        return res.status(500).json({
            message: "Unable to search users"
        });
    }
};
const getFollowing = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .select("following")
            .populate("following", "name");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const following = user.following
            .filter(Boolean)
            .map(person => ({
                id: person._id,
                name: person.name,
                isFollowing: true
            }));

        return res.status(200).json(following);

    } catch (error) {
        return res.status(500).json({
            message: "Unable to fetch followed users"
        });
    }
};

module.exports = {
    getProfile,
    updateInterests,
    followUser,
    unfollowUser,
    searchUsers,
    getFollowing
};