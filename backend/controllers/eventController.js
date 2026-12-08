const Event = require("../models/Event");


// =====================================================
// GET ALL EVENTS
// =====================================================

const getEvents = async (req, res) => {
  try {
    let query = {};

    const {
      search,
      category,
      location,
      date,
      minPrice,
      maxPrice,
      sort,
    } = req.query;


    // Search
    if (search) {
      query.$or = [
        {
          title: {
            $regex: search,
            $options: "i",
          },
        },
        {
          description: {
            $regex: search,
            $options: "i",
          },
        },
      ];
    }


    // Category
    if (category) {
      query.category = {
        $regex: `^${category}$`,
        $options: "i",
      };
    }


    // Location
    if (location) {
      query.location = {
        $regex: location,
        $options: "i",
      };
    }


    // Date
    if (date) {
      const selectedDate = new Date(date);

      if (!isNaN(selectedDate.getTime())) {
        const nextDate = new Date(selectedDate);

        nextDate.setDate(
          nextDate.getDate() + 1
        );

        query.date = {
          $gte: selectedDate,
          $lt: nextDate,
        };
      }
    }


    // Minimum price
    if (
      minPrice !== undefined &&
      minPrice !== ""
    ) {
      query.price = {
        ...query.price,
        $gte: Number(minPrice),
      };
    }


    // Maximum price
    if (
      maxPrice !== undefined &&
      maxPrice !== ""
    ) {
      query.price = {
        ...query.price,
        $lte: Number(maxPrice),
      };
    }


    // Sorting
    let sortOption = {};

    if (sort === "price_asc") {
      sortOption.price = 1;

    } else if (sort === "price_desc") {
      sortOption.price = -1;

    } else if (sort === "date_asc") {
      sortOption.date = 1;

    } else if (sort === "date_desc") {
      sortOption.date = -1;

    } else {
      sortOption.date = 1;
    }


    const events =
      await Event.find(query)
        .sort(sortOption);


    res.status(200).json({
      success: true,
      count: events.length,
      events,
    });

  } catch (error) {

    console.error(
      "GET EVENTS ERROR:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Failed to fetch events",
    });
  }
};


// =====================================================
// GET SINGLE EVENT
// =====================================================

const getEventById = async (req, res) => {
  try {

    const event =
      await Event.findById(
        req.params.id
      );


    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }


    res.status(200).json({
      success: true,
      event,
    });

  } catch (error) {

    console.error(
      "GET EVENT ERROR:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Failed to fetch event",
    });
  }
};


// =====================================================
// CREATE EVENT
// =====================================================

const createEvent = async (req, res) => {
  try {

    const {
      title,
      description,
      date,
      time,
      location,
      category,
      price,
      image,
      capacity,
      organizer,
      status,
      highlights,
      speakers,
      schedule,
      gallery,
    } = req.body;


    // Required fields
    if (
      !title ||
      !description ||
      !date ||
      !time ||
      !location ||
      !category
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Title, description, date, time, location and category are required",
      });
    }


    // Validate title
    if (title.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message:
          "Title must be at least 3 characters",
      });
    }


    // Validate description
    if (description.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message:
          "Description must be at least 10 characters",
      });
    }


    // Validate location
    if (location.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Location is invalid",
      });
    }


    // Validate category
    if (category.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Category is invalid",
      });
    }


    // Validate date
    const eventDate =
      new Date(date);

    if (isNaN(eventDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid event date",
      });
    }


    // Event date cannot be in past
    const today = new Date();

    today.setHours(
      0,
      0,
      0,
      0
    );


    if (eventDate < today) {
      return res.status(400).json({
        success: false,
        message:
          "Event date cannot be in the past",
      });
    }


    // Price
    const eventPrice =
      price === undefined ||
      price === ""
        ? 0
        : Number(price);


    if (
      isNaN(eventPrice) ||
      eventPrice < 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Price must be a valid non-negative number",
      });
    }


    // Capacity
    const eventCapacity =
      capacity === undefined ||
      capacity === ""
        ? 100
        : Number(capacity);


    if (
      isNaN(eventCapacity) ||
      !Number.isInteger(
        eventCapacity
      ) ||
      eventCapacity <= 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Capacity must be a positive whole number",
      });
    }


    // Create event
    const event =
      await Event.create({

        title:
          title.trim(),

        description:
          description.trim(),

        date:
          eventDate,

        time:
          time.trim(),

        location:
          location.trim(),

        category:
          category.trim(),

        price:
          eventPrice,

        image:
          image
            ? image.trim()
            : "",

        capacity:
          eventCapacity,

        organizer:
          organizer
            ? organizer.trim()
            : "EventSphere",

        status:
          status || "upcoming",


        // ⭐ GALLERY
        gallery:
          Array.isArray(gallery)
            ? gallery.filter(
                (url) =>
                  typeof url ===
                    "string" &&
                  url.trim() !== ""
              )
            : [],


        // Highlights
        highlights:
          Array.isArray(
            highlights
          )
            ? highlights
            : [],


        // Speakers
        speakers:
          Array.isArray(
            speakers
          )
            ? speakers
            : [],


        // Schedule
        schedule:
          Array.isArray(
            schedule
          )
            ? schedule
            : [],
      });


    res.status(201).json({
      success: true,
      message:
        "Event created successfully",
      event,
    });

  } catch (error) {

    console.error(
      "CREATE EVENT ERROR:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to create event",
    });
  }
};


// =====================================================
// UPDATE EVENT
// =====================================================

const updateEvent = async (req, res) => {
  try {

    const { id } =
      req.params;


    const {
      title,
      description,
      category,
      date,
      time,
      location,
      image,
      price,
      capacity,
      organizer,
      status,
      highlights,
      speakers,
      schedule,
      gallery,
    } = req.body;


    const event =
      await Event.findById(id);


    if (!event) {
      return res.status(404).json({
        success: false,
        message:
          "Event not found",
      });
    }


    // =================================================
    // BASIC FIELDS
    // =================================================

    if (title !== undefined) {
      event.title =
        title.trim();
    }


    if (description !== undefined) {

      if (
        description.trim().length < 10
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Description must be at least 10 characters",
        });
      }

      event.description =
        description.trim();
    }


    if (category !== undefined) {
      event.category =
        category.trim();
    }


    if (date !== undefined) {

      const eventDate =
        new Date(date);


      if (
        isNaN(
          eventDate.getTime()
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid event date",
        });
      }


      event.date =
        eventDate;
    }


    if (time !== undefined) {
      event.time =
        time.trim();
    }


    if (location !== undefined) {
      event.location =
        location.trim();
    }


    if (image !== undefined) {
      event.image =
        image.trim();
    }


    if (organizer !== undefined) {
      event.organizer =
        organizer.trim();
    }


    if (status !== undefined) {
      event.status =
        status;
    }


    // =================================================
    // PRICE
    // =================================================

    if (price !== undefined) {

      const eventPrice =
        Number(price);


      if (
        isNaN(eventPrice) ||
        eventPrice < 0
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Price must be a valid non-negative number",
        });
      }


      event.price =
        eventPrice;
    }


    // =================================================
    // CAPACITY
    // =================================================

    if (capacity !== undefined) {

      const eventCapacity =
        Number(capacity);


      if (
        isNaN(eventCapacity) ||
        !Number.isInteger(
          eventCapacity
        ) ||
        eventCapacity <= 0
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Capacity must be a positive whole number",
        });
      }


      event.capacity =
        eventCapacity;
    }


    // =================================================
    // HIGHLIGHTS
    // =================================================

    if (
      Array.isArray(highlights)
    ) {
      event.highlights =
        highlights;
    }


    // =================================================
    // SPEAKERS
    // =================================================

    if (
      Array.isArray(speakers)
    ) {
      event.speakers =
        speakers;
    }


    // =================================================
    // SCHEDULE
    // =================================================

    if (
      Array.isArray(schedule)
    ) {
      event.schedule =
        schedule;
    }


    // =================================================
    // ⭐ GALLERY
    // =================================================

    if (
      Array.isArray(gallery)
    ) {

      event.gallery =
        gallery
          .filter(
            (url) =>
              typeof url ===
                "string" &&
              url.trim() !== ""
          )
          .map(
            (url) =>
              url.trim()
          );

    }


    // =================================================
    // SAVE
    // =================================================

    const updatedEvent =
      await event.save();


    console.log(
      "UPDATED EVENT ID:",
      updatedEvent._id
    );

    console.log(
      "UPDATED GALLERY:",
      updatedEvent.gallery
    );


    res.status(200).json({
      success: true,
      message:
        "Event updated successfully",
      event:
        updatedEvent,
    });

  } catch (error) {

    console.error(
      "UPDATE EVENT ERROR:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to update event",
    });
  }
};


// =====================================================
// DELETE EVENT
// =====================================================

const deleteEvent = async (req, res) => {
  try {

    const event =
      await Event.findById(
        req.params.id
      );


    if (!event) {
      return res.status(404).json({
        success: false,
        message:
          "Event not found",
      });
    }


    await Event.findByIdAndDelete(
      req.params.id
    );


    res.status(200).json({
      success: true,
      message:
        "Event deleted successfully",
      event,
    });

  } catch (error) {

    console.error(
      "DELETE EVENT ERROR:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to delete event",
    });
  }
};


// =====================================================
// EXPORTS
// =====================================================

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
};
