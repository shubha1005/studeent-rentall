const mongoose = require("mongoose");

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: String,

    // Keep your existing top-level address for quick access
    address: {
      type: String,
      required: true,
    },

    rent: {
      type: Number,
      required: true,
    },

    // ✅ Enhanced location field (GeoJSON + address)
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
        required: true,
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
      // New: save human-readable address inside location
      address: {
        type: String,
      },
    },

    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    // Instead of just verified: true/false → we use status
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    images: { type: [String], default: [] },
  },
  { timestamps: true }
);

// ✅ Geo index for location-based queries
propertySchema.index({ location: "2dsphere" });

module.exports = mongoose.model("Property", propertySchema);





// const mongoose = require("mongoose");

// const propertySchema = new mongoose.Schema(
//   {
//     title: {
//       type: String,
//       required: true,
//     },
//     description: String,
//     address: String,
//     rent: {
//       type: Number,
//       required: true,
//     },
//     location: {
//       type: {
//         type: String,
//         enum: ["Point"],
//         default: "Point",
//         required: true,
//       },
//       coordinates: {
//         type: [Number], // [longitude, latitude]
//         required: true,
//       },
//     },
//     postedBy: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//     },

//     // Instead of just verified: true/false → we use status
//     status: {
//       type: String,
//       enum: ["pending", "approved", "rejected"],
//       default: "pending",
//     },
//   },
//   { timestamps: true }
// );

// // ✅ Geo index
// propertySchema.index({ location: "2dsphere" });

// module.exports = mongoose.model("Property", propertySchema);







// const mongoose = require("mongoose");

// const propertySchema = new mongoose.Schema({
//   title: {
//     type: String,
//     required: true,
//   },
//   description: String,
//   address: String,
//   rent: {
//     type: Number,
//     required: true,
//   },
//   location: {
//     type: {
//       type: String,
//       enum: ["Point"],
//       default: "Point",
//     },
//     coordinates: {
//       type: [Number], // [longitude, latitude]
//       required: true,
//     },
//   },
//   postedBy: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "User",
//   },
//   verified: {
//     type: Boolean,
//     default: false,
//   },
// }, { timestamps: true });

// // Create 2dsphere index for GeoSearch
// propertySchema.index({ location: "2dsphere" });

// module.exports = mongoose.model("Property", propertySchema);
