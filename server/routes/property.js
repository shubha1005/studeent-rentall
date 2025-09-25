const express = require("express");
const router = express.Router();
const multer = require("multer");
const Property = require("../models/Property");
const protectRoute = require("../middleware/authMiddleware");

// ==========================
// Multer Setup for Images
// ==========================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // make sure /uploads exists
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

/**
 * ✅ POST /api/properties/add
 * Landlord adds new property (status defaults to "pending")
 */
router.post("/add", protectRoute, upload.array("images", 5), async (req, res) => {
  try {
    const { title, description, address, rent, latitude, longitude, locationAddress } = req.body;

    // 1️⃣ Basic required fields check
    if (!title || !address || !rent || latitude === undefined || longitude === undefined) {
      return res.status(400).json({ msg: "Title, address, rent, latitude and longitude are required" });
    }

    // 2️⃣ Convert to numbers
    const lat = Number(latitude);
    const lng = Number(longitude);

    if (isNaN(lat) || isNaN(lng)) {
      return res.status(400).json({ msg: "Latitude and Longitude must be valid numbers" });
    }

    // 3️⃣ Collect uploaded image paths
    const imagePaths = req.files ? req.files.map((file) => file.path) : [];

    // 4️⃣ Create property
    const newProperty = new Property({
      title,
      description,
      address,
      rent,
      location: {
        type: "Point",
        coordinates: [lng, lat], // GeoJSON order: [longitude, latitude]
        address: locationAddress || address, // fallback
      },
      images: imagePaths,
      postedBy: req.user.id,
      status: "pending",
    });

    await newProperty.save();
    res.status(201).json({
      msg: "Property submitted for approval",
      property: newProperty,
    });
  } catch (err) {
    console.error("❌ Add property error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

/**
 * ✅ GET /api/properties/approved
 * For students (only approved listings)
 */
router.get("/approved", async (req, res) => {
  try {
    const properties = await Property.find({ status: "approved" })
      .populate("postedBy", "name email");
    res.json(properties);
  } catch (err) {
    console.error("❌ Error fetching approved:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

/**
 * ✅ GET /api/properties/pending
 * For Admin (see unapproved listings)
 */
router.get("/pending", protectRoute, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ msg: "Access denied" });
    }

    const properties = await Property.find({ status: "pending" })
      .populate("postedBy", "name email");
    res.json(properties);
  } catch (err) {
    console.error("❌ Error fetching pending:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

/**
 * ✅ PATCH /api/properties/approve/:id
 * Admin approves property
 */
router.patch("/approve/:id", protectRoute, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ msg: "Access denied" });
    }

    const property = await Property.findByIdAndUpdate(
      req.params.id,
      { status: "approved" },
      { new: true }
    );

    if (!property) return res.status(404).json({ msg: "Property not found" });

    res.json({ msg: "Property approved", property });
  } catch (err) {
    console.error("❌ Approve property error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

/**
 * ✅ PATCH /api/properties/reject/:id
 * Admin rejects property
 */
router.patch("/reject/:id", protectRoute, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ msg: "Access denied" });
    }

    const property = await Property.findByIdAndUpdate(
      req.params.id,
      { status: "rejected" },
      { new: true }
    );

    if (!property) return res.status(404).json({ msg: "Property not found" });

    res.json({ msg: "Property rejected", property });
  } catch (err) {
    console.error("❌ Reject property error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;









// const express = require("express");
// const router = express.Router();
// const Property = require("../models/Property");
// const protectRoute = require("../middleware/authMiddleware");

// /**
//  * ✅ POST /api/properties/add
//  * Landlord adds new property (status defaults to "pending")
//  */
// router.post("/add", protectRoute, async (req, res) => {
//   try {
//     const { title, description, address, rent, latitude, longitude, locationAddress } = req.body;

//     // 1️⃣ Basic required fields check
//     if (!title || !address || !rent || latitude === undefined || longitude === undefined) {
//       return res.status(400).json({ msg: "Title, address, rent, latitude and longitude are required" });
//     }

//     // 2️⃣ Convert to numbers
//     const lat = Number(latitude);
//     const lng = Number(longitude);

//     if (isNaN(lat) || isNaN(lng)) {
//       return res.status(400).json({ msg: "Latitude and Longitude must be valid numbers" });
//     }

//     // 3️⃣ Create property
//     const newProperty = new Property({
//       title,
//       description,
//       address,
//       rent,
//       location: {
//         type: "Point",
//         coordinates: [lng, lat], // GeoJSON order: [longitude, latitude]
//         address: locationAddress || address, // fallback
//       },
//       images: images || [],
//       postedBy: req.user.id,
//       status: "pending",
//     });

//     await newProperty.save();
//     res.status(201).json({
//       msg: "Property submitted for approval",
//       property: newProperty,
//     });
//   } catch (err) {
//     console.error("❌ Add property error:", err);
//     res.status(500).json({ msg: "Server error" });
//   }
// });

// /**
//  * ✅ GET /api/properties/approved
//  * For students (only approved listings)
//  */
// router.get("/approved", async (req, res) => {
//   try {
//     const properties = await Property.find({ status: "approved" }) .populate("postedBy", "name email"); // ✅ include host info;
//     res.json(properties);
//   } catch (err) {
//     console.error("❌ Error fetching approved:", err);
//     res.status(500).json({ msg: "Server error" });
//   }
// });

// /**
//  * ✅ GET /api/properties/pending
//  * For Admin (see unapproved listings)
//  */
// router.get("/pending", protectRoute, async (req, res) => {
//   try {
//     if (req.user.role !== "admin") {
//       return res.status(403).json({ msg: "Access denied" });
//     }

//     const properties = await Property.find({ status: "pending" }).populate("postedBy", "name email");
//     res.json(properties);
//   } catch (err) {
//     console.error("❌ Error fetching pending:", err);
//     res.status(500).json({ msg: "Server error" });
//   }
// });

// /**
//  * ✅ PATCH /api/properties/approve/:id
//  * Admin approves property
//  */
// router.patch("/approve/:id", protectRoute, async (req, res) => {
//   try {
//     if (req.user.role !== "admin") {
//       return res.status(403).json({ msg: "Access denied" });
//     }

//     const property = await Property.findByIdAndUpdate(
//       req.params.id,
//       { status: "approved" },
//       { new: true }
//     );

//     if (!property) return res.status(404).json({ msg: "Property not found" });

//     res.json({ msg: "Property approved", property });
//   } catch (err) {
//     console.error("❌ Approve property error:", err);
//     res.status(500).json({ msg: "Server error" });
//   }
// });

// /**
//  * ✅ PATCH /api/properties/reject/:id
//  * Admin rejects property
//  */
// router.patch("/reject/:id", protectRoute, async (req, res) => {
//   try {
//     if (req.user.role !== "admin") {
//       return res.status(403).json({ msg: "Access denied" });
//     }

//     const property = await Property.findByIdAndUpdate(
//       req.params.id,
//       { status: "rejected" },
//       { new: true }
//     );

//     if (!property) return res.status(404).json({ msg: "Property not found" });

//     res.json({ msg: "Property rejected", property });
//   } catch (err) {
//     console.error("❌ Reject property error:", err);
//     res.status(500).json({ msg: "Server error" });
//   }
// });

// module.exports = router;







// const express = require("express");
// const router = express.Router();
// const Property = require("../models/Property");
// const protectRoute = require("../middleware/authMiddleware");

// /**
//  * ✅ POST /api/properties/add
//  * Landlord adds new property (status defaults to "pending")
//  */
// router.post("/add", protectRoute, async (req, res) => {
//   try {
//     const { title, description, address, rent, latitude, longitude, locationAddress } = req.body;

//     // validate lat/lng
//     if (!latitude || !longitude) {
//       return res.status(400).json({ msg: "Latitude and longitude are required" });
//     }

//     const newProperty = new Property({
//       title,
//       description,
//       address,
//       rent,
//       location: {
//         type: "Point",
//         coordinates: [parseFloat(longitude), parseFloat(latitude)], // enforce number
//         address: locationAddress || address, // fallback to main address if none given
//       },
//       postedBy: req.user.id,
//       status: "pending",
//     });

//     await newProperty.save();
//     res.status(201).json({ msg: "Property submitted for approval", property: newProperty });
//   } catch (err) {
//     console.error("Add property error:", err);
//     res.status(500).json({ msg: "Server error" });
//   }
// });

// /**
//  * ✅ GET /api/properties/approved
//  * For students (only approved listings)
//  */
// router.get("/approved", async (req, res) => {
//   try {
//     const properties = await Property.find({ status: "approved" });
//     res.json(properties);
//   } catch (err) {
//     console.error("Error fetching approved:", err);
//     res.status(500).json({ msg: "Server error" });
//   }
// });

// /**
//  * ✅ GET /api/properties/pending
//  * For Admin (see unapproved listings)
//  */
// router.get("/pending", protectRoute, async (req, res) => {
//   try {
//     if (req.user.role !== "admin") {
//       return res.status(403).json({ msg: "Access denied" });
//     }

//     const properties = await Property.find({ status: "pending" }).populate("postedBy", "name email");
//     res.json(properties);
//   } catch (err) {
//     console.error("Error fetching pending:", err);
//     res.status(500).json({ msg: "Server error" });
//   }
// });

// /**
//  * ✅ PATCH /api/properties/approve/:id
//  * Admin approves property
//  */
// router.patch("/approve/:id", protectRoute, async (req, res) => {
//   try {
//     if (req.user.role !== "admin") {
//       return res.status(403).json({ msg: "Access denied" });
//     }

//     const property = await Property.findByIdAndUpdate(
//       req.params.id,
//       { status: "approved" },
//       { new: true }
//     );

//     if (!property) return res.status(404).json({ msg: "Property not found" });

//     res.json({ msg: "Property approved", property });
//   } catch (err) {
//     console.error("Approve property error:", err);
//     res.status(500).json({ msg: "Server error" });
//   }
// });

// /**
//  * ✅ PATCH /api/properties/reject/:id
//  * Admin rejects property
//  */
// router.patch("/reject/:id", protectRoute, async (req, res) => {
//   try {
//     if (req.user.role !== "admin") {
//       return res.status(403).json({ msg: "Access denied" });
//     }

//     const property = await Property.findByIdAndUpdate(
//       req.params.id,
//       { status: "rejected" },
//       { new: true }
//     );

//     if (!property) return res.status(404).json({ msg: "Property not found" });

//     res.json({ msg: "Property rejected", property });
//   } catch (err) {
//     console.error("Reject property error:", err);
//     res.status(500).json({ msg: "Server error" });
//   }
// });

// module.exports = router;







// const express = require("express");
// const router = express.Router();
// const Property = require("../models/Property");
// const protectRoute = require("../middleware/authMiddleware");

// /**
//  * ✅ POST /api/properties/add
//  * Landlord adds new property (status defaults to "pending")
//  */
// router.post("/add", protectRoute, async (req, res) => {
//   try {
//     const { title, description, address, rent, latitude, longitude } = req.body;

//     const newProperty = new Property({
//       title,
//       description,
//       address,
//       rent,
//       location: {
//         type: "Point",
//         coordinates: [longitude, latitude],
//       },
//       postedBy: req.user.id,
//       status: "pending",
//     });

//     await newProperty.save();
//     res.status(201).json({ msg: "Property submitted for approval", property: newProperty });
//   } catch (err) {
//     console.error("Add property error:", err);
//     res.status(500).json({ msg: "Server error" });
//   }
// });

// /**
//  * ✅ GET /api/properties/approved
//  * For students (only approved listings)
//  */
// router.get("/approved", async (req, res) => {
//   try {
//     const properties = await Property.find({ status: "approved" });
//     res.json(properties);
//   } catch (err) {
//     console.error("Error fetching approved:", err);
//     res.status(500).json({ msg: "Server error" });
//   }
// });

// /**
//  * ✅ GET /api/properties/pending
//  * For Admin (see unapproved listings)
//  */
// router.get("/pending", protectRoute, async (req, res) => {
//   try {
//     if (req.user.role !== "admin") {
//       return res.status(403).json({ msg: "Access denied" });
//     }

//     const properties = await Property.find({ status: "pending" }).populate("postedBy", "name email");
//     res.json(properties);
//   } catch (err) {
//     console.error("Error fetching pending:", err);
//     res.status(500).json({ msg: "Server error" });
//   }
// });

// /**
//  * ✅ PATCH /api/properties/approve/:id
//  * Admin approves property
//  */
// router.patch("/approve/:id", protectRoute, async (req, res) => {
//   try {
//     if (req.user.role !== "admin") {
//       return res.status(403).json({ msg: "Access denied" });
//     }

//     const property = await Property.findByIdAndUpdate(
//       req.params.id,
//       { status: "approved" },
//       { new: true }
//     );

//     if (!property) return res.status(404).json({ msg: "Property not found" });

//     res.json({ msg: "Property approved", property });
//   } catch (err) {
//     console.error("Approve property error:", err);
//     res.status(500).json({ msg: "Server error" });
//   }
// });

// /**
//  * ✅ PATCH /api/properties/reject/:id
//  * Admin rejects property
//  */
// router.patch("/reject/:id", protectRoute, async (req, res) => {
//   try {
//     if (req.user.role !== "admin") {
//       return res.status(403).json({ msg: "Access denied" });
//     }

//     const property = await Property.findByIdAndUpdate(
//       req.params.id,
//       { status: "rejected" },
//       { new: true }
//     );

//     if (!property) return res.status(404).json({ msg: "Property not found" });

//     res.json({ msg: "Property rejected", property });
//   } catch (err) {
//     console.error("Reject property error:", err);
//     res.status(500).json({ msg: "Server error" });
//   }
// });

// module.exports = router;












// const express = require("express");
// const router = express.Router();
// const Property = require("../models/Property");
// const protectRoute = require("../middleware/authMiddleware");

// // ✅ POST /api/properties/add - Landlord adds new property
// router.post("/add", protectRoute, async (req, res) => {
//   try {
//     const { title, description, address, rent, latitude, longitude } = req.body;

//     const newProperty = new Property({
//       title,
//       description,
//       address,
//       rent,
//       location: {
//         type: "Point",
//         coordinates: [longitude, latitude],
//       },
//       postedBy: req.user.id,
//       status: "pending", // 👈 default when landlord adds
//     });

//     await newProperty.save();
//     res.status(201).json({ msg: "Property submitted for approval", property: newProperty });
//   } catch (err) {
//     console.error("Add property error:", err);
//     res.status(500).json({ msg: "Server error" });
//   }
// });

// // ✅ GET /api/properties/approved - For students (only approved listings)
// router.get("/approved", async (req, res) => {
//   try {
//     const properties = await Property.find({ status: "approved" });
//     res.json(properties);
//   } catch (err) {
//     console.error("Error fetching approved:", err);
//     res.status(500).json({ msg: "Server error" });
//   }
// });

// // ✅ GET /api/properties/pending - For Admin (see unapproved listings)
// router.get("/pending", protectRoute, async (req, res) => {
//   try {
//     if (req.user.role !== "admin") {
//       return res.status(403).json({ msg: "Access denied" });
//     }

//     const properties = await Property.find({ status: "pending" }).populate("postedBy", "name email");
//     res.json(properties);
//   } catch (err) {
//     console.error("Error fetching pending:", err);
//     res.status(500).json({ msg: "Server error" });
//   }
// });

// // ✅ PATCH /api/properties/approve/:id - Admin approves listing
// router.patch("/approve/:id", protectRoute, async (req, res) => {
//   try {
//     if (req.user.role !== "admin") {
//       return res.status(403).json({ msg: "Access denied" });
//     }

//     const property = await Property.findByIdAndUpdate(
//       req.params.id,
//       { status: "approved" },
//       { new: true }
//     );

//     if (!property) return res.status(404).json({ msg: "Property not found" });

//     res.json({ msg: "Property approved", property });
//   } catch (err) {
//     console.error("Approve property error:", err);
//     res.status(500).json({ msg: "Server error" });
//   }
// });

// // ✅ PATCH /api/properties/reject/:id - Admin rejects listing
// router.patch("/reject/:id", protectRoute, async (req, res) => {
//   try {
//     if (req.user.role !== "admin") {
//       return res.status(403).json({ msg: "Access denied" });
//     }

//     const property = await Property.findByIdAndUpdate(
//       req.params.id,
//       { status: "rejected" },
//       { new: true }
//     );

//     if (!property) return res.status(404).json({ msg: "Property not found" });

//     res.json({ msg: "Property rejected", property });
//   } catch (err) {
//     console.error("Reject property error:", err);
//     res.status(500).json({ msg: "Server error" });
//   }
// });

// // GET /api/properties/unverified - Admin only
// router.get("/unverified", protectRoute, async (req, res) => {
//   try {
//     if (req.user.role !== "admin") {
//       return res.status(403).json({ msg: "Access denied" });
//     }

//     const unverifiedProperties = await Property.find({ status:"pending"})
//       .populate("postedBy", "name email");
      
//     res.json(unverifiedProperties);
//   } catch (err) {
//     console.error("Error fetching unverified:", err);
//     res.status(500).json({ msg: "Server error" });
//   }
// });


// module.exports = router;




// const express = require("express");
// const router = express.Router();
// const Property = require("../models/Property");
// const protectRoute = require("../middleware/authMiddleware");

// // ✅ POST /api/properties/add - Landlord adds new property
// router.post("/add", protectRoute, async (req, res) => {
//   try {
//     const { title, description, address, rent, latitude, longitude } = req.body;

//     const newProperty = new Property({
//       title,
//       description,
//       address,
//       rent,
//       location: {
//         type: "Point",
//         coordinates: [longitude, latitude],
//       },
//       postedBy: req.user.id,
//     });

//     await newProperty.save();
//     res.status(201).json({ msg: "Property added successfully", property: newProperty });
//   } catch (err) {
//     console.error("Add property error:", err);
//     res.status(500).json({ msg: "Server error" });
//   }
// });

// // ✅ GET /api/properties/verified - For students (only verified listings)
// router.get("/verified", async (req, res) => {
//   try {
//     const properties = await Property.find({ verified: true });
//     res.json(properties);
//   } catch (err) {
//     console.error("Error fetching verified:", err);
//     res.status(500).json({ msg: "Server error" });
//   }
// });


// // PATCH /api/properties/verify/:id
// router.patch("/verify/:id", protectRoute, async (req, res) => {
//   if (req.user.role !== "admin") {
//     return res.status(403).json({ msg: "Access denied" });
//   }

//   try {
//     const property = await Property.findByIdAndUpdate(
//       req.params.id,
//       { verified: true },
//       { new: true }
//     );
//     if (!property) return res.status(404).json({ msg: "Property not found" });

//     res.json({ msg: "Property verified", property });
//   } catch (err) {
//     console.error("Error verifying property:", err);
//     res.status(500).json({ msg: "Server error" });
//   }
// });

// // ✅ UNVERIFIED PROPERTIES - Admin only
// router.get("/unverified", protectRoute, async (req, res) => {
//   if (req.user.role !== "admin") {
//     return res.status(403).json({ msg: "Access denied" });
//   }

//   try {
//     const unverified = await Property.find({ verified: false }).populate("postedBy", "name email");
//     res.json(unverified);
//   } catch (err) {
//     console.error("Error fetching unverified:", err);
//     res.status(500).json({ msg: "Server error" });
//   }
// });



// module.exports = router;



