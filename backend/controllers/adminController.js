const users = require("../data/users");
const events = require("../data/events");
const registrations = require("../data/registrations");
const favorites = require("../data/favorites");
const contacts = require("../data/contacts");
const Registration = require("../models/Registration");

const User = require("../models/User");


// =====================================================
// DASHBOARD STATISTICS
// =====================================================

const getDashboardStats = async (req, res) => {
  try {

    // MongoDB users count
    const totalUsers = await User.countDocuments();

    // Existing event data
    const totalEvents = events.length;

    // Existing registration data
    const totalRegistrations = registrations.filter(
      (registration) =>
        registration.status === "registered"
    ).length;

    const totalFavorites = favorites.length;

    const totalContacts = contacts.length;

    const unreadContacts = contacts.filter(
      (contact) =>
        contact.status === "unread"
    ).length;


    res.status(200).json({
      success: true,

      stats: {
        totalUsers,
        totalEvents,
        totalRegistrations,
        totalFavorites,
        totalContacts,
        unreadContacts,
      },
    });

  } catch (error) {

    console.error(
      "DASHBOARD ERROR:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to fetch dashboard statistics",
    });
  }
};


// =====================================================
// GET ALL USERS
// =====================================================

const getAllUsers = async (req, res) => {
  try {

    const users = await User.find()
      .select("-password")
      .sort({
        createdAt: -1,
      });


    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });

  } catch (error) {

    console.error(
      "GET USERS ERROR:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to fetch users",
    });
  }
};


// =====================================================
// DELETE USER
// =====================================================

const deleteUser = async (req, res) => {
  try {

    const { id } = req.params;


    // Admin cannot delete himself
    if (req.user.id === id) {

      return res.status(400).json({
        success: false,
        message:
          "You cannot delete your own account",
      });
    }


    // Find user
    const user = await User.findById(id);


    if (!user) {

      return res.status(404).json({
        success: false,
        message:
          "User not found",
      });
    }


    // Delete user's registrations
    await Registration.deleteMany({
      user: id,
    });


    // Delete user
    await User.findByIdAndDelete(id);


    res.status(200).json({
      success: true,

      message:
        "User deleted successfully",

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {

    console.error(
      "DELETE USER ERROR:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to delete user",
    });
  }
};


// =====================================================
// CHANGE USER ROLE
// =====================================================

const changeUserRole = async (req, res) => {
  try {

    const { id } = req.params;
    const { role } = req.body;


    // Validate role
    if (
      !["user", "admin"].includes(role)
    ) {

      return res.status(400).json({
        success: false,
        message:
          "Role must be either user or admin",
      });
    }


    // Admin cannot change his own role
    if (req.user.id === id) {

      return res.status(400).json({
        success: false,
        message:
          "You cannot change your own role",
      });
    }


    // Find user
    const user = await User.findById(id);


    if (!user) {

      return res.status(404).json({
        success: false,
        message:
          "User not found",
      });
    }


    // Change role
    user.role = role;

    await user.save();


    res.status(200).json({
      success: true,

      message:
        "User role updated successfully",

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {

    console.error(
      "CHANGE ROLE ERROR:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to change user role",
    });
  }
};


// =====================================================
// GET ALL CONTACTS
// =====================================================

const getAllContacts = (req, res) => {
  try {

    res.status(200).json({
      success: true,
      count: contacts.length,
      contacts,
    });

  } catch (error) {

    console.error(
      "GET CONTACTS ERROR:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to fetch contact messages",
    });
  }
};


// =====================================================
// MARK CONTACT AS READ
// =====================================================

const markContactAsRead = (req, res) => {
  try {

    const { id } = req.params;


    const contact = contacts.find(
      (contact) =>
        contact.id === id
    );


    if (!contact) {

      return res.status(404).json({
        success: false,
        message:
          "Contact message not found",
      });
    }


    contact.status = "read";


    res.status(200).json({
      success: true,

      message:
        "Message marked as read",

      contact,
    });

  } catch (error) {

    console.error(
      "MARK CONTACT ERROR:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to update message",
    });
  }
};


// =====================================================
// DELETE CONTACT
// =====================================================

const deleteContact = (req, res) => {
  try {

    const { id } = req.params;


    const index = contacts.findIndex(
      (contact) =>
        contact.id === id
    );


    if (index === -1) {

      return res.status(404).json({
        success: false,
        message:
          "Contact message not found",
      });
    }


    const deletedContact =
      contacts.splice(index, 1)[0];


    res.status(200).json({
      success: true,

      message:
        "Contact message deleted successfully",

      contact: deletedContact,
    });

  } catch (error) {

    console.error(
      "DELETE CONTACT ERROR:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to delete contact message",
    });
  }
};


// =====================================================
// EXPORTS
// =====================================================
// =====================================================
// GET ALL REGISTRATIONS
// =====================================================

const getAllRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find()
      .populate("user", "name email role")
      .populate(
        "event",
        "title category date time location price capacity organizer status"
      )
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: registrations.length,
      registrations,
    });
  } catch (error) {
    console.error("GET ALL REGISTRATIONS ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load registrations",
    });
  }
};


// =====================================================
// DELETE REGISTRATION
// =====================================================

const deleteRegistration = async (req, res) => {
  try {
    const { id } = req.params;

    const registration = await Registration.findById(id);

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: "Registration not found",
      });
    }

    await Registration.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Registration deleted successfully",
    });
  } catch (error) {
    console.error("DELETE REGISTRATION ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete registration",
    });
  }
};
module.exports = {

  getDashboardStats,

  getAllUsers,

  deleteUser,

  changeUserRole,

  getAllContacts,

  markContactAsRead,

  deleteContact,
  getAllRegistrations,
  deleteRegistration,

};
