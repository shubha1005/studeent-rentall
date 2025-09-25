// routes/budget.js
const express = require("express");
const router = express.Router();
const Property = require("../models/Property");

/**
 * Helper: Haversine Formula → distance in KM
 */
function getDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) *
      Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Estimate travel time & cost
 */
function estimateTravel(distanceKm, mode) {
  let speed, costPerKm;

  switch (mode) {
    case "walking":
      speed = 5; // km/h
      costPerKm = 0;
      break;
    case "driving":
      speed = 30; // avg speed in Mumbai
      costPerKm = 10; // ₹10/km (petrol or shared cab approx)
      break;
    case "transit":
      speed = 25; // avg bus/train
      costPerKm = 3; // cheap ticket/pass
      break;
    default:
      speed = 20;
      costPerKm = 5;
  }

  const timeHrs = distanceKm / speed;
  const timeMin = Math.round(timeHrs * 60);
  const travelCost = Math.round(distanceKm * costPerKm * 2 * 22); 
  // 2-way trip × 22 working days per month

  return { timeMin, travelCost };
}

/**
 * ✅ POST /api/budget/estimate
 */
router.post("/estimate", async (req, res) => {
  try {
    const { universityCoords, properties, food, utilities, personal, transportMode } = req.body;

    if (!universityCoords || !universityCoords.lat || !universityCoords.lng) {
      return res.status(400).json({ msg: "University coordinates required" });
    }

    const props = await Property.find({ _id: { $in: properties } });

    if (!props.length) {
      return res.status(404).json({ msg: "No properties found" });
    }

    let result = {};

    props.forEach((p) => {
      const [lng, lat] = p.location.coordinates;
      const distKm = getDistanceKm(universityCoords.lat, universityCoords.lng, lat, lng);

      const { timeMin, travelCost } = estimateTravel(distKm, transportMode);

      const rent = p.rent;
      const monthly = rent + travelCost + (food || 0) + (utilities || 0) + (personal || 0);

      result[p._id] = {
        title: p.title,
        rent,
        travelDistanceKm: distKm.toFixed(2),
        travelTimeMin: timeMin,
        travelCost,
        food,
        utilities,
        personal,
        totalMonthly: monthly,
        quarterly: monthly * 3,
        yearly: monthly * 12,
      };
    });

    res.json(result);
  } catch (err) {
    console.error("Budget estimate error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
