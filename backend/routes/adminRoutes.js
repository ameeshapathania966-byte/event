const express = require("express");

const {
  getDashboardStats,
  getAllUsers,
  deleteUser,
  changeUserRole,
  getAllContacts,
  markContactAsRead,
  deleteContact,
  getAllRegistrations,
  deleteRegistration,
} = require("../controllers/adminController");

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

const router = express.Router();


// =====================================================
// ADMIN DASHBOARD
// =====================================================

router.get(
  "/dashboard",
  protect,
  admin,
  getDashboardStats
);


// =====================================================
// USER MANAGEMENT
// =====================================================

// Get all users
router.get(
  "/users",
  protect,
  admin,
  getAllUsers
);


// Delete user
router.delete(
  "/users/:id",
  protect,
  admin,
  deleteUser
);


// Change user role
router.put(
  "/users/:id/role",
  protect,
  admin,
  changeUserRole
);


// =====================================================
// CONTACT MANAGEMENT
// =====================================================

// Get all contacts
router.get(
  "/contacts",
  protect,
  admin,
  getAllContacts
);


// Mark contact as read
router.put(
  "/contacts/:id/read",
  protect,
  admin,
  markContactAsRead
);


// Delete contact
router.delete(
  "/contacts/:id",
  protect,
  admin,
  deleteContact
);

router.get(
  "/registrations",
  protect,
  admin,
  getAllRegistrations
);

router.delete(
  "/registrations/:id",
  protect,
  admin,
  deleteRegistration
);

module.exports = router;