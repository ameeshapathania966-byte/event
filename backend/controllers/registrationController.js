const Registration = require("../models/Registration");
const User = require("../models/User");
const Event = require("../models/Event");


// ======================================================
// REGISTER FOR EVENT
// ======================================================

const registerForEvent = async (req, res) => {
  try {
    const { eventId } = req.params;

    const userId = req.user.id;


    // --------------------------------------------------
    // CHECK USER
    // --------------------------------------------------

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }


    // --------------------------------------------------
    // CHECK EVENT
    // --------------------------------------------------

    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }


    // --------------------------------------------------
    // CHECK EVENT STATUS
    // --------------------------------------------------

    if (event.status === "completed") {
      return res.status(400).json({
        success: false,
        message: "Registration is closed for this event",
      });
    }


    // --------------------------------------------------
    // CHECK EVENT DATE
    // --------------------------------------------------

    const eventDate = new Date(event.date);

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    if (eventDate < today) {
      return res.status(400).json({
        success: false,
        message:
          "Registration is closed because the event has already passed",
      });
    }


    // --------------------------------------------------
    // CHECK DUPLICATE REGISTRATION
    // --------------------------------------------------

    const existingRegistration =
      await Registration.findOne({
        user: userId,
        event: eventId,
      });


    if (
      existingRegistration &&
      existingRegistration.status === "registered"
    ) {
      return res.status(409).json({
        success: false,
        message:
          "You are already registered for this event",
      });
    }


    // --------------------------------------------------
    // COUNT REGISTERED USERS
    // --------------------------------------------------

    const registeredSeats =
      await Registration.countDocuments({
        event: eventId,
        status: "registered",
      });


    // --------------------------------------------------
    // CHECK CAPACITY
    // --------------------------------------------------

    const capacity = Number(event.capacity);

    if (
      !Number.isInteger(capacity) ||
      capacity <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Event capacity is invalid",
      });
    }


    if (registeredSeats >= capacity) {
      return res.status(400).json({
        success: false,
        message: "Event is full",
      });
    }


    // --------------------------------------------------
    // CREATE REGISTRATION
    // --------------------------------------------------

    let registration;

    if (
      existingRegistration &&
      existingRegistration.status === "cancelled"
    ) {

      // Re-register after cancellation

      existingRegistration.status =
        "registered";

      existingRegistration.cancelledAt =
        undefined;

      registration =
        await existingRegistration.save();

    } else {

      registration =
        await Registration.create({
          user: userId,
          event: eventId,
          status: "registered",
        });

    }


    // --------------------------------------------------
    // POPULATE RESPONSE
    // --------------------------------------------------

    const populatedRegistration =
      await Registration.findById(
        registration._id
      )
        .populate(
          "user",
          "name email"
        )
        .populate(
          "event",
          "title description category date time location image price capacity organizer status gallery"
        );


    // --------------------------------------------------
    // SUCCESS RESPONSE
    // --------------------------------------------------

    res.status(201).json({

      success: true,

      message:
        "Event registration successful",

      registration:
        populatedRegistration,

      seats: {

        total: capacity,

        registered:
          registeredSeats + 1,

        available:
          Math.max(
            capacity -
              (registeredSeats + 1),
            0
          ),

      },

    });


  } catch (error) {

    console.error(
      "REGISTRATION ERROR:",
      error
    );


    res.status(500).json({

      success: false,

      message:
        "Failed to register for event",

    });

  }
};



// ======================================================
// GET MY REGISTRATIONS
// ======================================================

const getMyRegistrations = async (
  req,
  res
) => {

  try {

    const userId = req.user.id;


    const registrations =
      await Registration.find({

        user: userId,

        status: "registered",

      })
        .populate(
          "event",
          "title description category date time location image price capacity organizer status gallery"
        )
        .sort({
          createdAt: -1,
        });


    res.status(200).json({

      success: true,

      count:
        registrations.length,

      registrations,

    });


  } catch (error) {

    console.error(
      "MY REGISTRATIONS ERROR:",
      error
    );


    res.status(500).json({

      success: false,

      message:
        "Failed to fetch registrations",

    });

  }
};



// ======================================================
// CANCEL REGISTRATION
// ======================================================

const cancelRegistration = async (
  req,
  res
) => {

  try {

    const {
      registrationId
    } = req.params;

    const userId = req.user.id;


    // --------------------------------------------------
    // FIND REGISTRATION
    // --------------------------------------------------

    const registration =
      await Registration.findById(
        registrationId
      );


    if (!registration) {

      return res.status(404).json({

        success: false,

        message:
          "Registration not found",

      });

    }


    // --------------------------------------------------
    // CHECK OWNERSHIP
    // --------------------------------------------------

    if (
      registration.user.toString() !==
      userId
    ) {

      return res.status(403).json({

        success: false,

        message:
          "You can only cancel your own registration",

      });

    }


    // --------------------------------------------------
    // CHECK STATUS
    // --------------------------------------------------

    if (
      registration.status !==
      "registered"
    ) {

      return res.status(400).json({

        success: false,

        message:
          "This registration cannot be cancelled",

      });

    }


    // --------------------------------------------------
    // CANCEL
    // --------------------------------------------------

    registration.status =
      "cancelled";

    registration.cancelledAt =
      new Date();


    await registration.save();


    res.status(200).json({

      success: true,

      message:
        "Registration cancelled successfully",

      registration,

    });


  } catch (error) {

    console.error(
      "CANCEL REGISTRATION ERROR:",
      error
    );


    res.status(500).json({

      success: false,

      message:
        "Failed to cancel registration",

    });

  }
};



// ======================================================
// GET EVENT SEATS
// ======================================================

const getEventSeats = async (
  req,
  res
) => {

  try {

    const {
      eventId
    } = req.params;


    // --------------------------------------------------
    // FIND EVENT
    // --------------------------------------------------

    const event =
      await Event.findById(
        eventId
      );


    if (!event) {

      return res.status(404).json({

        success: false,

        message:
          "Event not found",

      });

    }


    // --------------------------------------------------
    // CAPACITY
    // --------------------------------------------------

    const totalSeats =
      Number(event.capacity);


    if (
      !Number.isInteger(
        totalSeats
      ) ||
      totalSeats <= 0
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Event capacity is invalid",

      });

    }


    // --------------------------------------------------
    // REGISTERED SEATS
    // --------------------------------------------------

    const registeredSeats =
      await Registration.countDocuments({

        event: eventId,

        status: "registered",

      });


    // --------------------------------------------------
    // RESPONSE
    // --------------------------------------------------

    res.status(200).json({

      success: true,

      seats: {

        total:
          totalSeats,

        registered:
          registeredSeats,

        available:
          Math.max(
            totalSeats -
              registeredSeats,
            0
          ),

      },

    });


  } catch (error) {

    console.error(
      "SEAT ERROR:",
      error
    );


    res.status(500).json({

      success: false,

      message:
        "Failed to fetch seat information",

    });

  }
};



module.exports = {

  registerForEvent,

  getMyRegistrations,

  cancelRegistration,

  getEventSeats,

};
