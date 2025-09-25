import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { motion, AnimatePresence } from "framer-motion";
import "leaflet/dist/leaflet.css";
import "leaflet-defaulticon-compatibility";
import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";
import "../styles/budgetplanner.css";

// Leaflet marker fix
import L from "leaflet";
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// Custom destination marker
const destinationIcon = L.divIcon({
  className: 'destination-marker',
  html: '<div class="marker-pin"></div><i class="fas fa-bullseye"></i>',
  iconSize: [30, 30],
  iconAnchor: [15, 30]
});

// Haversine Formula
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) *
      Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return (R * c).toFixed(2);
}

// Helper to fly map
function FlyToLocation({ coords }) {
  const map = useMap();
  useEffect(() => {
    if (coords) {
      map.flyTo([coords.lat, coords.lng], 14);
    }
  }, [coords, map]);
  return null;
}

function BudgetPlanner() {
  const location = useLocation();
  const navigate = useNavigate();
  const selectedProperties = location.state?.selectedProperties || [];

  const [dest, setDest] = useState(null);
  const [searchQ, setSearchQ] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Expenses
  const [food, setFood] = useState(3000);
  const [utilities, setUtilities] = useState(1500);
  const [personal, setPersonal] = useState(2000);
  const [mode, setMode] = useState("public");

  // Fetch coordinates when button pressed
  const fetchCoords = async () => {
    if (!searchQ.trim()) return;
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          searchQ + ", Mumbai"
        )}`
      );
      const data = await res.json();
      if (data.length > 0) {
        setDest({ lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) });
        setSuggestions([]);
        setShowSuggestions(false);
      } else {
        alert("Location not found. Try 'IIT Bombay', 'Dadar', 'Bandra', or 'Andheri'.");
      }
    } catch (err) {
      console.error("❌ Error fetching location:", err);
    }
  };

  // Fetch suggestions
  const fetchSuggestions = async (query) => {
    if (query.length < 3) {
      setSuggestions([]);
      return;
    }
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          query + ", Mumbai"
        )}`
      );
      const data = await res.json();
      setSuggestions(data.slice(0, 5));
    } catch (err) {
      console.error("❌ Error fetching suggestions:", err);
    }
  };

  // Travel time & cost
  const getTravelData = (distanceKm) => {
    let speed, costPerKm;
    if (mode === "walking") {
      speed = 5;
      costPerKm = 0;
    } else if (mode === "driving") {
      speed = 30;
      costPerKm = 12;
    } else {
      speed = 25;
      costPerKm = 8;
    }
    const time = (distanceKm / speed) * 60;
    const cost = distanceKm * costPerKm * 2 * 22; // round trip * 22 days
    return { time: time.toFixed(0), cost: Math.round(cost) };
  };

  const handleSuggestionClick = (suggestion) => {
    setSearchQ(suggestion.display_name);
    setDest({ lat: parseFloat(suggestion.lat), lng: parseFloat(suggestion.lon) });
    setSuggestions([]);
    setShowSuggestions(false);
  };

  if (selectedProperties.length === 0) {
    return (
      <div className="budget-planner-container">
        <div className="no-properties-message">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <i className="fas fa-home"></i>
            <h2>No Properties Selected</h2>
            <p>Please go back to the dashboard and select properties to compare.</p>
            <motion.button
              onClick={() => navigate("/student-dashboard")}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Back to Dashboard
            </motion.button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="budget-planner-container">
      <motion.div
        className="container"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <h2><i className="fas fa-chart-line"></i> Budget Planner</h2>

        {/* Search Section */}
        <div className="search-section">
          <div className="search-input-wrapper">
            <input
              type="text"
              value={searchQ}
              onChange={(e) => {
                setSearchQ(e.target.value);
                fetchSuggestions(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              placeholder="Enter your college / workplace (e.g., IIT Bombay)"
              className="search-input"
            />
            <i className="fas fa-search search-icon"></i>
            <motion.button
              onClick={fetchCoords}
              className="search-btn"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <i className="fas fa-map-marker-alt"></i> Set Destination
            </motion.button>
          </div>

          {showSuggestions && suggestions.length > 0 && (
            <div className="suggestions">
              {suggestions.map((suggestion, index) => (
                <div
                  key={index}
                  className="suggestion-item"
                  onClick={() => handleSuggestionClick(suggestion)}
                >
                  {suggestion.display_name}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Map */}
        <div className="map-container">
          <MapContainer
            center={[19.076, 72.8777]}
            zoom={12}
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {dest && <FlyToLocation coords={dest} />}
            {dest && (
              <Marker
                position={[dest.lat, dest.lng]}
                draggable={true}
                icon={destinationIcon}
                eventHandlers={{
                  dragend: (e) => {
                    const marker = e.target;
                    const pos = marker.getLatLng();
                    setDest({ lat: pos.lat, lng: pos.lng });
                  },
                }}
              >
                <Popup>🎯 Destination (drag to adjust)</Popup>
              </Marker>
            )}
            
            {/* Property markers */}
            {selectedProperties.map((p) => (
              <Marker
                key={p._id}
                position={[p.location.coordinates[1], p.location.coordinates[0]]}
              >
                <Popup>
                  <strong>{p.title}</strong><br/>
                  ₹{p.rent} - {p.address}
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        {/* Selected Properties */}
        <div className="properties-section">
          <h3><i className="fas fa-map-marker-alt"></i> Selected Properties ({selectedProperties.length})</h3>
          <div className="properties-grid">
            <AnimatePresence>
              {selectedProperties.map((p, index) => {
                const distance = dest
                  ? getDistance(
                      dest.lat,
                      dest.lng,
                      p.location.coordinates[1],
                      p.location.coordinates[0]
                    )
                  : null;
                const travel = distance ? getTravelData(distance) : null;
                const total =
                  (p.rent || 0) +
                  (travel?.cost || 0) +
                  (parseInt(food) || 0) +
                  (parseInt(utilities) || 0) +
                  (parseInt(personal) || 0);

                return (
                  <motion.div
                    key={p._id}
                    className="property-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                  >
                    <h4>{p.title}</h4>
                    <p className="property-address">{p.address}</p>
                    <div className="property-details">
                      <div className="detail-item">
                        <i className="fas fa-home"></i>
                        <span>Rent: ₹{p.rent}/month</span>
                      </div>
                      {distance && (
                        <>
                          <div className="detail-item">
                            <i className="fas fa-ruler"></i>
                            <span>Distance: {distance} km</span>
                          </div>
                          <div className="detail-item">
                            <i className="fas fa-clock"></i>
                            <span>Travel: {travel.time} min</span>
                          </div>
                          <div className="detail-item">
                            <i className="fas fa-bus"></i>
                            <span>Travel Cost: ₹{travel.cost}/month</span>
                          </div>
                        </>
                      )}
                      <div className="detail-item">
                        <i className="fas fa-utensils"></i>
                        <span>Food: ₹{food || 0}</span>
                      </div>
                      <div className="detail-item">
                        <i className="fas fa-bolt"></i>
                        <span>Utilities: ₹{utilities || 0}</span>
                      </div>
                      <div className="detail-item">
                        <i className="fas fa-user"></i>
                        <span>Personal: ₹{personal || 0}</span>
                      </div>
                    </div>
                    <div className="total-cost">
                      <i className="fas fa-calculator"></i>
                      Total Monthly: ₹{total}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        {/* Expenses Section */}
        <div className="expenses-section">
          <h3><i className="fas fa-calculator"></i> Monthly Expenses</h3>
          <div className="expenses-grid">
            <div className="expense-input">
              <label><i className="fas fa-utensils"></i> Food Expense</label>
              <input
                type="number"
                value={food}
                onChange={(e) => setFood(e.target.value)}
                min="0"
              />
            </div>
            <div className="expense-input">
              <label><i className="fas fa-bolt"></i> Utilities</label>
              <input
                type="number"
                value={utilities}
                onChange={(e) => setUtilities(e.target.value)}
                min="0"
              />
            </div>
            <div className="expense-input">
              <label><i className="fas fa-user"></i> Personal Expense</label>
              <input
                type="number"
                value={personal}
                onChange={(e) => setPersonal(e.target.value)}
                min="0"
              />
            </div>
            <div className="expense-input">
              <label><i className="fas fa-car"></i> Travel Mode</label>
              <select value={mode} onChange={(e) => setMode(e.target.value)}>
                <option value="walking">🚶 Walking</option>
                <option value="public">🚌 Public Transport</option>
                <option value="driving">🚗 Driving</option>
              </select>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default BudgetPlanner;











// import React, { useState } from "react";
// import { useLocation } from "react-router-dom";
// import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
// import "leaflet/dist/leaflet.css";
// import "leaflet-defaulticon-compatibility";
// import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";

// // Haversine Formula
// function getDistance(lat1, lon1, lat2, lon2) {
//   const R = 6371;
//   const dLat = (lat2 - lat1) * Math.PI / 180;
//   const dLon = (lon2 - lon1) * Math.PI / 180;
//   const a =
//     Math.sin(dLat / 2) ** 2 +
//     Math.cos(lat1 * Math.PI / 180) *
//       Math.cos(lat2 * Math.PI / 180) *
//       Math.sin(dLon / 2) ** 2;
//   const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
//   return (R * c).toFixed(2);
// }

// // Helper to fly map
// function FlyToLocation({ coords }) {
//   const map = useMap();
//   if (coords) {
//     map.flyTo([coords.lat, coords.lng], 14);
//   }
//   return null;
// }

// function BudgetPlanner() {
//   const location = useLocation();
//   const selectedProperties =
//     location.state?.properties || location.state?.selectedProperties || [];

//   const [dest, setDest] = useState(null);
//   const [searchQ, setSearchQ] = useState("");

//   // Expenses
//   const [food, setFood] = useState("");
//   const [utilities, setUtilities] = useState("");
//   const [personal, setPersonal] = useState("");
//   const [mode, setMode] = useState("driving");

//   // Fetch coordinates when button pressed
//   const fetchCoords = async () => {
//     if (!searchQ.trim()) return;
//     try {
//       const res = await fetch(
//         `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
//           searchQ
//         )}, India`
//       );
//       const data = await res.json();
//       if (data.length > 0) {
//         setDest({ lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) });
//       } else {
//         alert("Location not found");
//       }
//     } catch (err) {
//       console.error("❌ Error fetching location:", err);
//     }
//   };

//   // Travel time & cost
//   const getTravelData = (distanceKm) => {
//     let speed, costPerKm;
//     if (mode === "walking") {
//       speed = 5;
//       costPerKm = 0;
//     } else if (mode === "driving") {
//       speed = 30;
//       costPerKm = 10;
//     } else {
//       speed = 25;
//       costPerKm = 5;
//     }
//     const time = (distanceKm / speed) * 60;
//     const cost = distanceKm * costPerKm * 2 * 22; // round trip * 22 days
//     return { time: time.toFixed(0), cost: Math.round(cost) };
//   };

//   return (
//     <div className="p-4">
//       <h2 className="text-2xl font-bold mb-4">📊 Budget Planner</h2>

//       {/* Searchbar + Button */}
//       <div className="flex gap-2 mb-3">
//         <input
//           type="text"
//           value={searchQ}
//           onChange={(e) => setSearchQ(e.target.value)}
//           placeholder="Enter your college / workplace"
//           className="border p-2 rounded w-full"
//         />
//         <button
//           onClick={fetchCoords}
//           className="px-4 py-2 bg-blue-600 text-white rounded"
//         >
//           Set Destination
//         </button>
//       </div>

//       {/* Map */}
//       <MapContainer
//         center={[19.076, 72.8777]}
//         zoom={12}
//         style={{ height: "350px", marginBottom: "1rem" }}
//       >
//         <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
//         {dest && <FlyToLocation coords={dest} />}
//         {dest && (
//           <Marker
//             position={[dest.lat, dest.lng]}
//             draggable={true}
//             eventHandlers={{
//               dragend: (e) => {
//                 const marker = e.target;
//                 const pos = marker.getLatLng();
//                 setDest({ lat: pos.lat, lng: pos.lng });
//               },
//             }}
//           >
//             <Popup>🎯 Destination (drag to adjust)</Popup>
//           </Marker>
//         )}
//       </MapContainer>

//       {/* Selected Properties */}
//       <h3 className="text-lg font-semibold">📍 Selected Properties</h3>
//       {selectedProperties.length === 0 ? (
//         <p className="text-gray-500">No properties selected yet.</p>
//       ) : (
//         <div className="grid md:grid-cols-2 gap-4 my-4">
//           {selectedProperties.map((p) => {
//             let distance = dest
//               ? getDistance(
//                   dest.lat,
//                   dest.lng,
//                   p.location.coordinates[1],
//                   p.location.coordinates[0]
//                 )
//               : null;
//             let travel = distance ? getTravelData(distance) : null;
//             let total =
//               (p.rent || 0) +
//               (travel?.cost || 0) +
//               (parseInt(food) || 0) +
//               (parseInt(utilities) || 0) +
//               (parseInt(personal) || 0);

//             return (
//               <div key={p._id} className="p-4 border rounded shadow">
//                 <h4 className="font-bold">{p.title}</h4>
//                 <p>{p.address}</p>
//                 <p>💰 Rent: ₹{p.rent}</p>
//                 {distance && (
//                   <>
//                     <p>📏 Distance: {distance} km</p>
//                     <p>🕒 Travel Time: {travel.time} min</p>
//                     <p>🚌 Travel Cost: ₹{travel.cost}/month</p>
//                   </>
//                 )}
//                 <p>🍴 Food: ₹{food || 0}</p>
//                 <p>💡 Utilities: ₹{utilities || 0}</p>
//                 <p>🎉 Personal: ₹{personal || 0}</p>
//                 <p className="font-semibold mt-2">
//                   ✅ Total Monthly: ₹{total}
//                 </p>
//               </div>
//             );
//           })}
//         </div>
//       )}

//       {/* Expense Inputs */}
//       <div className="grid md:grid-cols-2 gap-2">
//         <input
//           type="number"
//           placeholder="Food Expense"
//           value={food}
//           onChange={(e) => setFood(e.target.value)}
//           className="border p-2 rounded"
//         />
//         <input
//           type="number"
//           placeholder="Utilities"
//           value={utilities}
//           onChange={(e) => setUtilities(e.target.value)}
//           className="border p-2 rounded"
//         />
//         <input
//           type="number"
//           placeholder="Personal Expense"
//           value={personal}
//           onChange={(e) => setPersonal(e.target.value)}
//           className="border p-2 rounded"
//         />
//         <select
//           value={mode}
//           onChange={(e) => setMode(e.target.value)}
//           className="border p-2 rounded"
//         >
//           <option value="walking">🚶 Walking</option>
//           <option value="driving">🚗 Driving</option>
//           <option value="public">🚌 Public Transport</option>
//         </select>
//       </div>
//     </div>
//   );
// }

// export default BudgetPlanner;







