const Favorite = require("../models/Favorite");
const Event = require("../models/Event");

// ==========================================
// ADD EVENT TO FAVORITES
// ==========================================

const addFavorite = async (req, res) => {
  try {
    const { eventId } = req.params;
    const userId = req.user.id;

    // Check event
    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    // Check if already favorite
    const existingFavorite = await Favorite.findOne({
      user: userId,
      event: eventId,
    });

    if (existingFavorite) {
      return res.status(409).json({
        success: false,
        message: "Event already added to favorites",
      });
    }

    // Create favorite
    const favorite = await Favorite.create({
      user: userId,
      event: eventId,
    });

    res.status(201).json({
      success: true,
      message: "Event added to favorites",
      favorite,
    });

  } catch (error) {
    console.error("ADD FAVORITE ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};


// ==========================================
// GET MY FAVORITES
// ==========================================

const getMyFavorites = async (req, res) => {
  try {
    const userId = req.user.id;

    const favorites = await Favorite.find({
      user: userId,
    })
      .populate(
        "event",
        "title description category date time location image price capacity organizer status gallery"
      )
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: favorites.length,
      favorites,
    });

  } catch (error) {
    console.error("GET FAVORITES ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};


// ==========================================
// REMOVE EVENT FROM FAVORITES
// ==========================================

const removeFavorite = async (req, res) => {
  try {
    const { eventId } = req.params;
    const userId = req.user.id;

    const favorite = await Favorite.findOne({
      user: userId,
      event: eventId,
    });

    if (!favorite) {
      return res.status(404).json({
        success: false,
        message: "Favorite not found",
      });
    }

    await Favorite.findByIdAndDelete(
      favorite._id
    );

    res.status(200).json({
      success: true,
      message: "Event removed from favorites",
    });

  } catch (error) {
    console.error("REMOVE FAVORITE ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};


// ==========================================
// CHECK FAVORITE STATUS
// ==========================================

const checkFavorite = async (req, res) => {
  try {
    const { eventId } = req.params;
    const userId = req.user.id;

    const favorite = await Favorite.findOne({
      user: userId,
      event: eventId,
    });

    res.status(200).json({
      success: true,
      isFavorite: Boolean(favorite),
    });

  } catch (error) {
    console.error("CHECK FAVORITE ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};


module.exports = {
  addFavorite,
  getMyFavorites,
  removeFavorite,
  checkFavorite,
};