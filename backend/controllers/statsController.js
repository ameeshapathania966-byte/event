const Event = require("../models/Event");
const Registration = require("../models/Registration");


// ==========================================
// GET WEBSITE STATS
// ==========================================

const getStats = async (req, res) => {
  try {

    // Total Events
    const totalEvents =
      await Event.countDocuments();


    // Total unique registered attendees
    const attendeeUsers =
      await Registration.distinct(
        "user",
        {
          status: "registered"
        }
      );


    const totalAttendees =
      attendeeUsers.length;


    // Unique Organizers
    const organizers =
      await Event.distinct(
        "organizer"
      );


    const totalOrganizers =
      organizers.filter(
        (item) =>
          item &&
          item.trim() !== ""
      ).length;


    // Unique Cities / Locations
    const cities =
      await Event.distinct(
        "location"
      );


    const totalCities =
      cities.filter(
        (item) =>
          item &&
          item.trim() !== ""
      ).length;


    res.status(200).json({

      success: true,

      stats: {
        events: totalEvents,
        attendees: totalAttendees,
        organizers: totalOrganizers,
        cities: totalCities
      }

    });

  } catch (error) {

    console.error(
      "GET STATS ERROR:",
      error
    );

    res.status(500).json({

      success: false,

      message:
        "Failed to load website statistics"

    });

  }
};


module.exports = {
  getStats
};