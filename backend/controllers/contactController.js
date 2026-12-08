const { randomUUID } = require("crypto");
const contacts = require("../data/contacts");

// ==================== SUBMIT CONTACT ====================

const submitContact = (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Required fields
    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: "Name, email and message are required",
      });
    }

    // Validate name
    if (name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Name must be at least 2 characters",
      });
    }

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    // Validate message
    if (message.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: "Message must be at least 10 characters",
      });
    }

    // Create contact
    const contact = {
      id: randomUUID(),
      name: name.trim(),
      email: normalizedEmail,
      subject: subject ? subject.trim() : "",
      message: message.trim(),
      status: "unread",
      createdAt: new Date().toISOString(),
    };

    contacts.push(contact);

    res.status(201).json({
      success: true,
      message: "Your message has been sent successfully",
      contact,
    });
  } catch (error) {
    console.error("SUBMIT CONTACT ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to submit contact form",
    });
  }
};

// ==================== GET ALL CONTACTS ====================

const getContacts = (req, res) => {
  try {
    res.status(200).json({
      success: true,
      count: contacts.length,
      contacts,
    });
  } catch (error) {
    console.error("GET CONTACTS ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch contact messages",
    });
  }
};

module.exports = {
  submitContact,
  getContacts,
};