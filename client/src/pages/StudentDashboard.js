import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-defaulticon-compatibility";
import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";

// Haversine formula to calculate distance in KM
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return (R * c).toFixed(2);
}

// Helper to move map programmatically
function FlyToLocation({ coords }) {
  const map = useMap();
  useEffect(() => {
    if (coords) map.flyTo([coords.lat, coords.lng], 14);
  }, [coords, map]);
  return null;
}

function StudentDashboard() {
  const navigate = useNavigate();
  const [properties, setProperties] = useState([]);
  const [filtered, setFiltered] = useState([]);

  // Filters
  const [searchQ, setSearchQ] = useState("");
  const [minRent, setMinRent] = useState("");
  const [maxRent, setMaxRent] = useState("");
  const [userLoc, setUserLoc] = useState(null);

  // Location search
  const [locSearch, setLocSearch] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // selected for comparison
  const [selected, setSelected] = useState([]);

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/properties/approved"
        );
        setProperties(res.data);
        setFiltered(res.data);
      } catch (err) {
        console.error("❌ Error fetching properties:", err);
      }
    };
    fetchProperties();
  }, []);

  // toggle select function
  const toggleSelect = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // go to budget planner
  const goToPlanner = () => {
    const selectedProps = filtered.filter((p) => selected.includes(p._id));
    navigate("/budget-planner", { state: { selectedProperties: selectedProps } });
  };

  // Filters & Distance
  useEffect(() => {
    let list = [...properties];

    if (searchQ.trim()) {
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(searchQ.toLowerCase()) ||
          p.address.toLowerCase().includes(searchQ.toLowerCase())
      );
    }

    if (minRent) list = list.filter((p) => p.rent >= Number(minRent));
    if (maxRent) list = list.filter((p) => p.rent <= Number(maxRent));

    if (userLoc) {
      list = list.map((p) => {
        const dist = getDistance(
          userLoc.lat,
          userLoc.lng,
          p.location.coordinates[1],
          p.location.coordinates[0]
        );
        return { ...p, distance: dist };
      });
      list.sort((a, b) => a.distance - b.distance);
    }

    setFiltered(list);
  }, [searchQ, minRent, maxRent, properties, userLoc]);

  // 🌍 Fetch suggestions from Nominatim
  const handleLocationSearch = async (q) => {
    setLocSearch(q);
    if (q.length < 3) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${q}, Mumbai`
      );
      const data = await res.json();
      setSuggestions(data);
      setShowSuggestions(true);
    } catch (err) {
      console.error("❌ Location search failed:", err);
    }
  };

  // Select suggestion → set reference location
  const handleSelectSuggestion = (sug) => {
    const coords = { lat: parseFloat(sug.lat), lng: parseFloat(sug.lon) };
    setUserLoc(coords);
    setLocSearch(sug.display_name);
    setSuggestions([]);
    setShowSuggestions(false);
  };

  // Handle form submission
  const handleLocationSubmit = (e) => {
    e.preventDefault();
    if (suggestions.length > 0) {
      handleSelectSuggestion(suggestions[0]);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="content-wrapper">
        <h2>🏘️ Available Rentals</h2>

        {/* Filters */}
        <div className="filters">
          <input
            type="text"
            placeholder="Search by title or address..."
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
          />
          <input
            type="number"
            placeholder="Min Rent"
            value={minRent}
            onChange={(e) => setMinRent(e.target.value)}
          />
          <input
            type="number"
            placeholder="Max Rent"
            value={maxRent}
            onChange={(e) => setMaxRent(e.target.value)}
          />
        </div>

        {/* Location Search Box */}
        <div className="location-search">
          <form onSubmit={handleLocationSubmit}>
            <input
              type="text"
              placeholder="Search location/college/station..."
              value={locSearch}
              onChange={(e) => handleLocationSearch(e.target.value)}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            />
            <button type="submit">Search</button>
          </form>

          {showSuggestions && suggestions.length > 0 && (
            <ul className="suggestions">
              {suggestions.map((sug, idx) => (
                <li
                  key={idx}
                  onClick={() => handleSelectSuggestion(sug)}
                >
                  {sug.display_name}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Map */}
        <div className="map-container">
          <MapContainer
            center={[18.5204, 73.8567]}
            zoom={12}
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

            {userLoc && <FlyToLocation coords={userLoc} />}
            {userLoc && (
              <Marker position={[userLoc.lat, userLoc.lng]}>
                <Popup>📍 Your chosen location</Popup>
              </Marker>
            )}

            {filtered.map((p) => (
              <Marker
                key={p._id}
                position={[p.location.coordinates[1], p.location.coordinates[0]]}
              >
                <Popup>
                  <strong>{p.title}</strong>
                  <br />
                  ₹{p.rent} - {p.address}
                  {p.distance && <><br />📍 {p.distance} km away</>}
                  {p.postedBy && (
                    <>
                      <br />
                      👤 Host: {p.postedBy.name} ({p.postedBy.email})
                    </>
                  )}
                  {p.images && p.images.length > 0 && (
                    <div className="mt-2">
                      <img
                        src={`http://localhost:5000/${p.images[0]}`}
                        alt="property"
                        className="w-32 h-24 object-cover rounded"
                      />
                    </div>
                  )}
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        {/* Properties Grid */}
        <div className="properties-grid">
          {filtered.map((p, index) => (
            <div key={p._id} className="property-card" style={{animationDelay: `${(index % 3) * 0.1 + 0.1}s`}}>
              <div className="property-images">
                {p.images && p.images.length > 0 ? (
                  <img
                    src={`http://localhost:5000/${p.images[0]}`}
                    alt={p.title}
                  />
                ) : (
                  <img
                    src="https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80"
                    alt="Default property"
                  />
                )}
              </div>
              <div className="property-content">
                <h3 className="property-title">{p.title}</h3>
                <p className="property-description">{p.description}</p>
                <p className="property-rent">₹{p.rent} /month</p>
                <p className="property-address">📍 {p.address}</p>

                {p.distance && (
                  <p className="property-distance">📍 {p.distance} km from your location</p>
                )}

                {p.postedBy && (
                  <p className="property-host">
                    👤 Host: {p.postedBy.name} ({p.postedBy.email})
                  </p>
                )}

                {/* Multiple Images */}
                {p.images && p.images.length > 1 && (
                  <div className="property-images-grid">
                    {p.images.slice(1, 3).map((img, idx) => (
                      <img
                        key={idx}
                        src={`http://localhost:5000/${img}`}
                        alt={`property-${idx}`}
                      />
                    ))}
                  </div>
                )}

                <div className="property-actions">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={selected.includes(p._id)}
                      onChange={() => toggleSelect(p._id)}
                    />
                    Compare
                  </label>
                  <Link
                    to="/contract-generator"
                    state={{ property: p }}
                    className="generate-contract"
                  >
                    Generate Contract
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Compare button */}
        {selected.length >= 2 && (
          <div className="compare-section">
            <button onClick={goToPlanner} className="compare-btn">
              Compare in Budget Planner ({selected.length})
            </button>
          </div>
        )}
      </div>

      <style jsx>{`
        /* Full Screen Container */
        .dashboard-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
          padding: 0;
          margin: 0;
          width: 100%;
        }

        .content-wrapper {
          max-width: 1400px;
          margin: 0 auto;
          padding: 30px 20px;
        }

        h2 {
          text-align: center;
          font-size: 3rem;
          margin-bottom: 40px;
          color: #2c3e50;
          text-shadow: 2px 2px 4px rgba(0,0,0,0.1);
          font-weight: 700;
        }

        /* Filters Section */
        .filters {
          background: white;
          padding: 25px;
          border-radius: 20px;
          box-shadow: 0 15px 35px rgba(0,0,0,0.1);
          margin-bottom: 25px;
          display: flex;
          flex-wrap: wrap;
          gap: 20px;
          justify-content: center;
          width: 100%;
        }

        .filters input {
          padding: 15px 20px;
          border: 2px solid #e0e0e0;
          border-radius: 30px;
          font-size: 16px;
          transition: all 0.3s ease;
          flex: 1;
          min-width: 220px;
          background: #f8f9fa;
        }

        .filters input:focus {
          outline: none;
          border-color: #3498db;
          box-shadow: 0 0 15px rgba(52, 152, 219, 0.3);
          background: white;
        }

        .location-search {
          position: relative;
          background: white;
          padding: 25px;
          border-radius: 20px;
          box-shadow: 0 15px 35px rgba(0,0,0,0.1);
          margin-bottom: 25px;
          width: 100%;
        }

        .location-search form {
          display: flex;
          gap: 15px;
          align-items: center;
        }

        .location-search input {
          flex: 1;
          padding: 15px 20px;
          border: 2px solid #e0e0e0;
          border-radius: 30px;
          font-size: 16px;
          transition: all 0.3s ease;
          background: #f8f9fa;
        }

        .location-search input:focus {
          outline: none;
          border-color: #3498db;
          box-shadow: 0 0 15px rgba(52, 152, 219, 0.3);
          background: white;
        }

        .location-search button {
          padding: 15px 30px;
          background: linear-gradient(45deg, #3498db, #2980b9);
          color: white;
          border: none;
          border-radius: 30px;
          cursor: pointer;
          font-size: 16px;
          font-weight: 600;
          transition: all 0.3s ease;
          white-space: nowrap;
        }

        .location-search button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(52, 152, 219, 0.4);
        }

        /* Suggestions Dropdown */
        .suggestions {
          position: absolute;
          top: 100%;
          left: 25px;
          right: 25px;
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 15px;
          max-height: 250px;
          overflow-y: auto;
          box-shadow: 0 10px 30px rgba(0,0,0,0.15);
          z-index: 1000;
          margin-top: 10px;
        }

        .suggestions li {
          padding: 15px 20px;
          cursor: pointer;
          transition: all 0.3s ease;
          list-style: none;
          border-bottom: 1px solid #f0f0f0;
        }

        .suggestions li:last-child {
          border-bottom: none;
        }

        .suggestions li:hover {
          background: linear-gradient(45deg, #3498db15, #2980b915);
          color: #3498db;
        }

        /* Map Section */
        .map-container {
          height: 500px;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 15px 35px rgba(0,0,0,0.1);
          margin-bottom: 40px;
          background: #f8f9fa;
          width: 100%;
        }

        /* Properties Grid */
        .properties-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
          gap: 30px;
          margin-bottom: 40px;
          width: 100%;
        }

        .property-card {
          background: white;
          border-radius: 25px;
          overflow: hidden;
          box-shadow: 0 15px 35px rgba(0,0,0,0.1);
          transition: all 0.4s ease;
          position: relative;
          transform: translateY(0);
          opacity: 0;
          animation: fadeInUp 0.6s ease forwards;
        }

        .property-card:hover {
          transform: translateY(-10px);
          box-shadow: 0 25px 50px rgba(0,0,0,0.15);
        }

        .property-images {
          position: relative;
          height: 250px;
          overflow: hidden;
        }

        .property-images img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.4s ease;
        }

        .property-card:hover .property-images img {
          transform: scale(1.1);
        }

        .property-content {
          padding: 25px;
        }

        .property-title {
          font-size: 1.6rem;
          font-weight: 700;
          color: #2c3e50;
          margin-bottom: 15px;
          line-height: 1.3;
        }

        .property-rent {
          font-size: 2rem;
          color: #27ae60;
          font-weight: 700;
          margin-bottom: 15px;
        }

        .property-description {
          color: #7f8c8d;
          margin-bottom: 20px;
          line-height: 1.6;
          font-size: 1rem;
        }

        .property-address {
          color: #34495e;
          font-weight: 600;
          margin-bottom: 10px;
          font-size: 1rem;
        }

        .property-distance {
          color: #3498db;
          font-weight: 600;
          margin-bottom: 10px;
          font-size: 1rem;
        }

        .property-host {
          color: #95a5a6;
          font-size: 0.95rem;
          margin-bottom: 20px;
          line-height: 1.4;
        }

        .property-images-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin: 20px 0;
        }

        .property-images-grid img {
          width: 100%;
          height: 120px;
          object-fit: cover;
          border-radius: 12px;
          border: 2px solid #f0f0f0;
        }

        .property-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 20px;
          flex-wrap: wrap;
          gap: 15px;
        }

        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          color: #555;
          font-weight: 500;
          font-size: 1rem;
        }

        .checkbox-label input[type="checkbox"] {
          width: 20px;
          height: 20px;
          accent-color: #3498db;
          cursor: pointer;
        }

        .generate-contract {
          padding: 12px 25px;
          background: linear-gradient(45deg, #27ae60, #2ecc71);
          color: white;
          text-decoration: none;
          border-radius: 30px;
          font-weight: 600;
          transition: all 0.3s ease;
          font-size: 0.95rem;
        }

        .generate-contract:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(39, 174, 96, 0.4);
        }

        /* Compare Button */
        .compare-section {
          text-align: center;
          margin-top: 40px;
          width: 100%;
        }

        .compare-btn {
          padding: 18px 40px;
          background: linear-gradient(45deg, #e74c3c, #c0392b);
          color: white;
          border: none;
          border-radius: 35px;
          font-size: 1.2rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 8px 25px rgba(231, 76, 60, 0.3);
        }

        .compare-btn:hover {
          transform: scale(1.05);
          box-shadow: 0 12px 30px rgba(231, 76, 60, 0.4);
        }

        /* Creative Animations */
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Responsive Design */
        @media (max-width: 1200px) {
          .content-wrapper {
            padding: 25px 15px;
          }
          
          .properties-grid {
            grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
            gap: 25px;
          }
        }

        @media (max-width: 768px) {
          .content-wrapper {
            padding: 20px 10px;
          }

          h2 {
            font-size: 2.2rem;
            margin-bottom: 30px;
          }

          .filters {
            flex-direction: column;
            padding: 20px;
            gap: 15px;
          }

          .filters input {
            min-width: auto;
            width: 100%;
          }

          .location-search form {
            flex-direction: column;
            gap: 15px;
          }

          .location-search button {
            width: 100%;
          }

          .properties-grid {
            grid-template-columns: 1fr;
            gap: 20px;
          }

          .map-container {
            height: 400px;
            margin-bottom: 30px;
          }

          .property-actions {
            flex-direction: column;
            align-items: stretch;
          }

          .generate-contract {
            text-align: center;
          }
        }

        @media (max-width: 480px) {
          h2 {
            font-size: 1.8rem;
          }
          
          .property-content {
            padding: 20px;
          }
          
          .property-title {
            font-size: 1.4rem;
          }
          
          .property-rent {
            font-size: 1.6rem;
          }
        }
      `}</style>
    </div>
  );
}

export default StudentDashboard;












// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import { useNavigate, Link } from "react-router-dom";
// import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
// import "leaflet/dist/leaflet.css";
// import "leaflet-defaulticon-compatibility";
// import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";

// // Haversine formula to calculate distance in KM
// function getDistance(lat1, lon1, lat2, lon2) {
//   const R = 6371;
//   const dLat = ((lat2 - lat1) * Math.PI) / 180;
//   const dLon = ((lon2 - lon1) * Math.PI) / 180;
//   const a =
//     Math.sin(dLat / 2) ** 2 +
//     Math.cos((lat1 * Math.PI) / 180) *
//       Math.cos((lat2 * Math.PI) / 180) *
//       Math.sin(dLon / 2) ** 2;
//   const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
//   return (R * c).toFixed(2);
// }

// // Helper to move map programmatically
// function FlyToLocation({ coords }) {
//   const map = useMap();
//   useEffect(() => {
//     if (coords) map.flyTo([coords.lat, coords.lng], 14);
//   }, [coords, map]);
//   return null;
// }

// function StudentDashboard() {
//   const navigate = useNavigate();
//   const [properties, setProperties] = useState([]);
//   const [filtered, setFiltered] = useState([]);

//   // Filters
//   const [searchQ, setSearchQ] = useState("");
//   const [minRent, setMinRent] = useState("");
//   const [maxRent, setMaxRent] = useState("");
//   const [userLoc, setUserLoc] = useState(null);

//   // Location search
//   const [locSearch, setLocSearch] = useState("");
//   const [suggestions, setSuggestions] = useState([]);

//   // selected for comparison
//   const [selected, setSelected] = useState([]);

//   useEffect(() => {
//     const fetchProperties = async () => {
//       try {
//         const res = await axios.get(
//           "http://localhost:5000/api/properties/approved"
//         );
//         setProperties(res.data);
//         setFiltered(res.data);
//       } catch (err) {
//         console.error("❌ Error fetching properties:", err);
//       }
//     };
//     fetchProperties();
//   }, []);

//   // toggle select function
//   const toggleSelect = (id) => {
//     setSelected((prev) =>
//       prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
//     );
//   };

//   // go to budget planner
//   const goToPlanner = () => {
//     const selectedProps = filtered.filter((p) => selected.includes(p._id));
//     navigate("/budget-planner", { state: { selectedProperties: selectedProps } });
//   };

//   // Filters & Distance
//   useEffect(() => {
//     let list = [...properties];

//     if (searchQ.trim()) {
//       list = list.filter(
//         (p) =>
//           p.title.toLowerCase().includes(searchQ.toLowerCase()) ||
//           p.address.toLowerCase().includes(searchQ.toLowerCase())
//       );
//     }

//     if (minRent) list = list.filter((p) => p.rent >= Number(minRent));
//     if (maxRent) list = list.filter((p) => p.rent <= Number(maxRent));

//     if (userLoc) {
//       list = list.map((p) => {
//         const dist = getDistance(
//           userLoc.lat,
//           userLoc.lng,
//           p.location.coordinates[1],
//           p.location.coordinates[0]
//         );
//         return { ...p, distance: dist };
//       });
//       list.sort((a, b) => a.distance - b.distance);
//     }

//     setFiltered(list);
//   }, [searchQ, minRent, maxRent, properties, userLoc]);

//   // 🌍 Fetch suggestions from Nominatim
//   const handleLocationSearch = async (q) => {
//     setLocSearch(q);
//     if (q.length < 3) {
//       setSuggestions([]);
//       return;
//     }
//     try {
//       const res = await fetch(
//         `https://nominatim.openstreetmap.org/search?format=json&q=${q}, Mumbai`
//       );
//       const data = await res.json();
//       setSuggestions(data);
//     } catch (err) {
//       console.error("❌ Location search failed:", err);
//     }
//   };

//   // Select suggestion → set reference location
//   const handleSelectSuggestion = (sug) => {
//     const coords = { lat: parseFloat(sug.lat), lng: parseFloat(sug.lon) };
//     setUserLoc(coords);
//     setLocSearch(sug.display_name);
//     setSuggestions([]);
//   };

//   return (
//     <div className="p-4">
//       <h2 className="text-2xl font-bold mb-4">🏘️ Available Rentals</h2>

//       {/* Filters */}
//       <div className="mb-4 flex flex-col md:flex-row gap-2">
//         <input
//           type="text"
//           placeholder="Search by title or address..."
//           value={searchQ}
//           onChange={(e) => setSearchQ(e.target.value)}
//           className="border p-2 rounded w-full md:w-1/3"
//         />
//         <input
//           type="number"
//           placeholder="Min Rent"
//           value={minRent}
//           onChange={(e) => setMinRent(e.target.value)}
//           className="border p-2 rounded w-full md:w-1/6"
//         />
//         <input
//           type="number"
//           placeholder="Max Rent"
//           value={maxRent}
//           onChange={(e) => setMaxRent(e.target.value)}
//           className="border p-2 rounded w-full md:w-1/6"
//         />
//       </div>

//       {/* Location Search Box */}
//       <div className="mb-4 relative">
//         <form
//           onSubmit={(e) => {
//             e.preventDefault();
//             if (suggestions.length > 0) {
//               handleSelectSuggestion(suggestions[0]);
//             }
//           }}
//           className="flex gap-2"
//         >
//           <input
//             type="text"
//             placeholder="Search location/college/station..."
//             value={locSearch}
//             onChange={(e) => handleLocationSearch(e.target.value)}
//             className="border p-2 rounded w-full"
//           />
//           <button
//             type="submit"
//             className="px-4 py-2 bg-blue-600 text-white rounded"
//           >
//             Search
//           </button>
//         </form>

//         {suggestions.length > 0 && (
//           <ul className="absolute bg-white border w-full mt-1 max-h-40 overflow-y-auto rounded shadow z-10">
//             {suggestions.map((sug, idx) => (
//               <li
//                 key={idx}
//                 className="p-2 hover:bg-gray-100 cursor-pointer"
//                 onClick={() => handleSelectSuggestion(sug)}
//               >
//                 {sug.display_name}
//               </li>
//             ))}
//           </ul>
//         )}
//       </div>

//       {/* Map */}
//       <MapContainer
//         center={[18.5204, 73.8567]}
//         zoom={12}
//         style={{ height: "400px", marginBottom: "1rem" }}
//       >
//         <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

//         {userLoc && <FlyToLocation coords={userLoc} />}
//         {userLoc && (
//           <Marker position={[userLoc.lat, userLoc.lng]}>
//             <Popup>📍 Your chosen location</Popup>
//           </Marker>
//         )}

//         {filtered.map((p) => (
//           <Marker
//             key={p._id}
//             position={[p.location.coordinates[1], p.location.coordinates[0]]}
//           >
//             <Popup>
//               <strong>{p.title}</strong>
//               <br />
//               ₹{p.rent} - {p.address}
//               {p.distance && <><br />📍 {p.distance} km away</>}
//               {p.postedBy && (
//                 <>
//                   <br />
//                   👤 Host: {p.postedBy.name} ({p.postedBy.email})
//                 </>
//               )}
//               {/* Show first image if exists */}
//               {p.images && p.images.length > 0 && (
//                 <div className="mt-2">
//                   <img
//                     src={`http://localhost:5000/${p.images[0]}`}
//                     alt="property"
//                     className="w-32 h-24 object-cover rounded"
//                   />
//                 </div>
//               )}
//             </Popup>
//           </Marker>
//         ))}
//       </MapContainer>

//       {/* Cards */}
//       <div className="grid gap-4 md:grid-cols-2">
//         {filtered.map((p) => (
//           <div key={p._id} className="border p-4 rounded shadow">
//             <h3 className="text-xl font-semibold">{p.title}</h3>
//             <p>{p.description}</p>
//             <p><strong>₹{p.rent}</strong> /month</p>
//             <p className="text-sm text-gray-600">{p.address}</p>

//             {p.distance && (
//               <p className="text-blue-600">📍 {p.distance} km from your location</p>
//             )}

//             {p.postedBy && (
//               <p className="text-sm text-gray-700">
//                 👤 Host: {p.postedBy.name} ({p.postedBy.email})
//               </p>
//             )}

//             {/* Multiple Images */}
//             {p.images && p.images.length > 0 && (
//               <div className="grid grid-cols-2 gap-2 mt-2">
//                 {p.images.map((img, idx) => (
//                   <img
//                     key={idx}
//                     src={`http://localhost:5000/${img}`} // ✅ full backend URL
//                     alt={`property-${idx}`}
//                     className="w-full h-32 object-cover rounded"
//                   />
//                 ))}
//               </div>
//             )}

//             {/* Selection checkbox */}
//             <div className="mt-2">
//               <label>
//                 <input
//                   type="checkbox"
//                   checked={selected.includes(p._id)}
//                   onChange={() => toggleSelect(p._id)}
//                 />{" "}
//                 Compare
//               </label>
//             </div>

//             {/* Contract Generator button */}
//             <Link
//               to="/contract-generator"
//               state={{ property: p }}
//               className="inline-block mt-2 px-3 py-1 bg-green-600 text-white rounded"
//             >
//               Generate Contract
//             </Link>
//           </div>
//         ))}
//       </div>

//       {/* Compare button */}
//       {selected.length >= 2 && (
//         <div className="mt-4">
//           <button
//             onClick={goToPlanner}
//             className="px-6 py-2 bg-green-600 text-white rounded"
//           >
//             Compare in Budget Planner ({selected.length})
//           </button>
//         </div>
//       )}
//     </div>
//   );
// }

// export default StudentDashboard;


















// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import { useNavigate, Link } from "react-router-dom";
// import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
// import "leaflet/dist/leaflet.css";
// import "leaflet-defaulticon-compatibility";
// import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";

// // Haversine formula to calculate distance in KM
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

// // Helper to move map programmatically
// function FlyToLocation({ coords }) {
//   const map = useMap();
//   useEffect(() => {
//     if (coords) map.flyTo([coords.lat, coords.lng], 14);
//   }, [coords, map]);
//   return null;
// }

// function StudentDashboard() {
//   const navigate = useNavigate();
//   const [properties, setProperties] = useState([]);
//   const [filtered, setFiltered] = useState([]);

//   // Filters
//   const [searchQ, setSearchQ] = useState("");
//   const [minRent, setMinRent] = useState("");
//   const [maxRent, setMaxRent] = useState("");
//   const [userLoc, setUserLoc] = useState(null);

//   // Location search
//   const [locSearch, setLocSearch] = useState("");
//   const [suggestions, setSuggestions] = useState([]);

//   // selected for comparison
//   const [selected, setSelected] = useState([]);

//   useEffect(() => {
//     const fetchProperties = async () => {
//       try {
//         const res = await axios.get("http://localhost:5000/api/properties/approved");
//         setProperties(res.data);
//         setFiltered(res.data);
//       } catch (err) {
//         console.error("❌ Error fetching properties:", err);
//       }
//     };
//     fetchProperties();
//   }, []);

//   // toggle select function
//   const toggleSelect = (id) => {
//     setSelected((prev) =>
//       prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
//     );
//   };

//   // go to budget planner
//   const goToPlanner = () => {
//     const selectedProps = filtered.filter(p => selected.includes(p._id));
//     navigate("/budget-planner", { state: { selectedProperties: selectedProps } });
//   };

//   // Filters & Distance
//   useEffect(() => {
//     let list = [...properties];

//     if (searchQ.trim()) {
//       list = list.filter(
//         (p) =>
//           p.title.toLowerCase().includes(searchQ.toLowerCase()) ||
//           p.address.toLowerCase().includes(searchQ.toLowerCase())
//       );
//     }

//     if (minRent) list = list.filter((p) => p.rent >= Number(minRent));
//     if (maxRent) list = list.filter((p) => p.rent <= Number(maxRent));

//     if (userLoc) {
//       list = list.map((p) => {
//         const dist = getDistance(
//           userLoc.lat,
//           userLoc.lng,
//           p.location.coordinates[1],
//           p.location.coordinates[0]
//         );
//         return { ...p, distance: dist };
//       });
//       list.sort((a, b) => a.distance - b.distance);
//     }

//     setFiltered(list);
//   }, [searchQ, minRent, maxRent, properties, userLoc]);

//   // 🌍 Fetch suggestions from Nominatim
//   const handleLocationSearch = async (q) => {
//     setLocSearch(q);
//     if (q.length < 3) {
//       setSuggestions([]);
//       return;
//     }
//     try {
//       const res = await fetch(
//         `https://nominatim.openstreetmap.org/search?format=json&q=${q}, Mumbai`
//       );
//       const data = await res.json();
//       setSuggestions(data);
//     } catch (err) {
//       console.error("❌ Location search failed:", err);
//     }
//   };

//   // Select suggestion → set reference location
//   const handleSelectSuggestion = (sug) => {
//     const coords = { lat: parseFloat(sug.lat), lng: parseFloat(sug.lon) };
//     setUserLoc(coords);
//     setLocSearch(sug.display_name);
//     setSuggestions([]);
//   };

//   return (
//     <div className="p-4">
//       <h2 className="text-2xl font-bold mb-4">🏘️ Available Rentals</h2>

//       {/* Filters */}
//       <div className="mb-4 flex flex-col md:flex-row gap-2">
//         <input
//           type="text"
//           placeholder="Search by title or address..."
//           value={searchQ}
//           onChange={(e) => setSearchQ(e.target.value)}
//           className="border p-2 rounded w-full md:w-1/3"
//         />
//         <input
//           type="number"
//           placeholder="Min Rent"
//           value={minRent}
//           onChange={(e) => setMinRent(e.target.value)}
//           className="border p-2 rounded w-full md:w-1/6"
//         />
//         <input
//           type="number"
//           placeholder="Max Rent"
//           value={maxRent}
//           onChange={(e) => setMaxRent(e.target.value)}
//           className="border p-2 rounded w-full md:w-1/6"
//         />
//       </div>

//       {/* Location Search Box */}
//       <div className="mb-4 relative">
//         <form
//           onSubmit={(e) => {
//             e.preventDefault();
//             if (suggestions.length > 0) {
//               handleSelectSuggestion(suggestions[0]);
//             }
//           }}
//           className="flex gap-2"
//         >
//           <input
//             type="text"
//             placeholder="Search location/college/station..."
//             value={locSearch}
//             onChange={(e) => handleLocationSearch(e.target.value)}
//             className="border p-2 rounded w-full"
//           />
//           <button
//             type="submit"
//             className="px-4 py-2 bg-blue-600 text-white rounded"
//           >
//             Search
//           </button>
//         </form>

//         {suggestions.length > 0 && (
//           <ul className="absolute bg-white border w-full mt-1 max-h-40 overflow-y-auto rounded shadow z-10">
//             {suggestions.map((sug, idx) => (
//               <li
//                 key={idx}
//                 className="p-2 hover:bg-gray-100 cursor-pointer"
//                 onClick={() => handleSelectSuggestion(sug)}
//               >
//                 {sug.display_name}
//               </li>
//             ))}
//           </ul>
//         )}
//       </div>

//       {/* Map */}
//       <MapContainer
//         center={[18.5204, 73.8567]}
//         zoom={12}
//         style={{ height: "400px", marginBottom: "1rem" }}
//       >
//         <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

//         {userLoc && <FlyToLocation coords={userLoc} />}
//         {userLoc && (
//           <Marker position={[userLoc.lat, userLoc.lng]}>
//             <Popup>📍 Your chosen location</Popup>
//           </Marker>
//         )}

//         {filtered.map((p) => (
//           <Marker
//             key={p._id}
//             position={[p.location.coordinates[1], p.location.coordinates[0]]}
//           >
//             <Popup>
//               <strong>{p.title}</strong>
//               <br />
//               ₹{p.rent} - {p.address}
//               {p.distance && <><br />📍 {p.distance} km away</>}
//               {/* ✅ Host Info */}
//               {p.postedBy && (
//                 <>
//                   <br />
//                   👤 Host: {p.postedBy.name} ({p.postedBy.email})
//                 </>
//               )}
//               {/* ✅ Show first image if exists */}
//             {p.images && p.images.length > 0 && (
//   <div className="mt-2">
//     <img
//       src={`/${p.images[0]}`} // <- prepend '/' to access uploads folder
//       alt="property"
//       className="w-32 h-24 object-cover rounded"
//     />
//   </div>
// )}
//             </Popup>
//           </Marker>
//         ))}
//       </MapContainer>

//       {/* Cards */}
//       <div className="grid gap-4 md:grid-cols-2">
//         {filtered.map((p) => (
//           <div key={p._id} className="border p-4 rounded shadow">
//             <h3 className="text-xl font-semibold">{p.title}</h3>
//             <p>{p.description}</p>
//             <p><strong>₹{p.rent}</strong> /month</p>
//             <p className="text-sm text-gray-600">{p.address}</p>

//             {p.distance && (
//               <p className="text-blue-600">📍 {p.distance} km from your location</p>
//             )}

//             {/* ✅ Host Info */}
//             {p.postedBy && (
//               <p className="text-sm text-gray-700">
//                 👤 Host: {p.postedBy.name} ({p.postedBy.email})
//               </p>
//             )}

//             {/* ✅ Multiple Images */}
//             {p.images && p.images.length > 0 && (
//               <div className="grid grid-cols-2 gap-2 mt-2">
//                 {p.images.map((img, idx) => (
//                   <img
//                     key={idx}
//                     src={img}
//                     alt={`property-${idx}`}
//                     className="w-full h-32 object-cover rounded"
//                   />
//                 ))}
//               </div>
//             )}

//             {/* ✅ selection checkbox */}
//             <div className="mt-2">
//               <label>
//                 <input
//                   type="checkbox"
//                   checked={selected.includes(p._id)}
//                   onChange={() => toggleSelect(p._id)}
//                 />{" "}
//                 Compare
//               </label>
//             </div>

//             {/* ✅ Generate Contract button */}
//             <Link
//               to="/contract-generator"
//               state={{ property: p }}
//               className="inline-block mt-2 px-3 py-1 bg-green-600 text-white rounded"
//             >
//               Generate Contract
//             </Link>
//           </div>
//         ))}
//       </div>

//       {/* ✅ Compare button */}
//       {selected.length >= 2 && (
//         <div className="mt-4">
//           <button
//             onClick={goToPlanner}
//             className="px-6 py-2 bg-green-600 text-white rounded"
//           >
//             Compare in Budget Planner ({selected.length})
//           </button>
//         </div>
//       )}
//     </div>
//   );
// }

// export default StudentDashboard;

















// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import { useNavigate, Link } from "react-router-dom";   // ✅ Link added
// import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
// import "leaflet/dist/leaflet.css";
// import "leaflet-defaulticon-compatibility";
// import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";

// // Haversine formula to calculate distance in KM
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

// // Helper to move map programmatically
// function FlyToLocation({ coords }) {
//   const map = useMap();
//   useEffect(() => {
//     if (coords) map.flyTo([coords.lat, coords.lng], 14);
//   }, [coords, map]);
//   return null;
// }

// function StudentDashboard() {
//   const navigate = useNavigate();   // ✅
//   const [properties, setProperties] = useState([]);
//   const [filtered, setFiltered] = useState([]);

//   // Filters
//   const [searchQ, setSearchQ] = useState("");
//   const [minRent, setMinRent] = useState("");
//   const [maxRent, setMaxRent] = useState("");
//   const [userLoc, setUserLoc] = useState(null);

//   // Location search
//   const [locSearch, setLocSearch] = useState("");
//   const [suggestions, setSuggestions] = useState([]);

//   // ✅ new state for selected properties
//   const [selected, setSelected] = useState([]);

//   useEffect(() => {
//     const fetchProperties = async () => {
//       try {
//         const res = await axios.get("http://localhost:5000/api/properties/approved");
//         setProperties(res.data);
//         setFiltered(res.data);
//       } catch (err) {
//         console.error("❌ Error fetching properties:", err);
//       }
//     };
//     fetchProperties();
//   }, []);

//   // ✅ toggle select function
//   const toggleSelect = (id) => {
//     setSelected((prev) =>
//       prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
//     );
//   };

//   // ✅ go to budget planner
//   const goToPlanner = () => {
//     const selectedProps = filtered.filter(p => selected.includes(p._id));
//     navigate("/budget-planner", { state: { selectedProperties: selectedProps } });
//   };

//   // ✅ Filters & Distance
//   useEffect(() => {
//     let list = [...properties];

//     if (searchQ.trim()) {
//       list = list.filter(
//         (p) =>
//           p.title.toLowerCase().includes(searchQ.toLowerCase()) ||
//           p.address.toLowerCase().includes(searchQ.toLowerCase())
//       );
//     }

//     if (minRent) list = list.filter((p) => p.rent >= Number(minRent));
//     if (maxRent) list = list.filter((p) => p.rent <= Number(maxRent));

//     if (userLoc) {
//       list = list.map((p) => {
//         const dist = getDistance(
//           userLoc.lat,
//           userLoc.lng,
//           p.location.coordinates[1],
//           p.location.coordinates[0]
//         );
//         return { ...p, distance: dist };
//       });
//       list.sort((a, b) => a.distance - b.distance);
//     }

//     setFiltered(list);
//   }, [searchQ, minRent, maxRent, properties, userLoc]);

//   // 🌍 Fetch suggestions from Nominatim
//   const handleLocationSearch = async (q) => {
//     setLocSearch(q);
//     if (q.length < 3) {
//       setSuggestions([]);
//       return;
//     }
//     try {
//       const res = await fetch(
//         `https://nominatim.openstreetmap.org/search?format=json&q=${q}, Mumbai`
//       );
//       const data = await res.json();
//       setSuggestions(data);
//     } catch (err) {
//       console.error("❌ Location search failed:", err);
//     }
//   };

//   // Select suggestion → set reference location
//   const handleSelectSuggestion = (sug) => {
//     const coords = { lat: parseFloat(sug.lat), lng: parseFloat(sug.lon) };
//     setUserLoc(coords);
//     setLocSearch(sug.display_name);
//     setSuggestions([]);
//   };

//   return (
//     <div className="p-4">
//       <h2 className="text-2xl font-bold mb-4">🏘️ Available Rentals</h2>

//       {/* Filters */}
//       <div className="mb-4 flex flex-col md:flex-row gap-2">
//         <input
//           type="text"
//           placeholder="Search by title or address..."
//           value={searchQ}
//           onChange={(e) => setSearchQ(e.target.value)}
//           className="border p-2 rounded w-full md:w-1/3"
//         />
//         <input
//           type="number"
//           placeholder="Min Rent"
//           value={minRent}
//           onChange={(e) => setMinRent(e.target.value)}
//           className="border p-2 rounded w-full md:w-1/6"
//         />
//         <input
//           type="number"
//           placeholder="Max Rent"
//           value={maxRent}
//           onChange={(e) => setMaxRent(e.target.value)}
//           className="border p-2 rounded w-full md:w-1/6"
//         />
//       </div>

//       {/* Location Search Box */}
//       <div className="mb-4 relative">
//         <form
//           onSubmit={(e) => {
//             e.preventDefault();
//             if (suggestions.length > 0) {
//               handleSelectSuggestion(suggestions[0]);
//             }
//           }}
//           className="flex gap-2"
//         >
//           <input
//             type="text"
//             placeholder="Search location/college/station..."
//             value={locSearch}
//             onChange={(e) => handleLocationSearch(e.target.value)}
//             className="border p-2 rounded w-full"
//           />
//           <button
//             type="submit"
//             className="px-4 py-2 bg-blue-600 text-white rounded"
//           >
//             Search
//           </button>
//         </form>

//         {suggestions.length > 0 && (
//           <ul className="absolute bg-white border w-full mt-1 max-h-40 overflow-y-auto rounded shadow z-10">
//             {suggestions.map((sug, idx) => (
//               <li
//                 key={idx}
//                 className="p-2 hover:bg-gray-100 cursor-pointer"
//                 onClick={() => handleSelectSuggestion(sug)}
//               >
//                 {sug.display_name}
//               </li>
//             ))}
//           </ul>
//         )}
//       </div>

//       {/* Map */}
//       <MapContainer
//         center={[18.5204, 73.8567]}
//         zoom={12}
//         style={{ height: "400px", marginBottom: "1rem" }}
//       >
//         <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

//         {userLoc && <FlyToLocation coords={userLoc} />}
//         {userLoc && (
//           <Marker position={[userLoc.lat, userLoc.lng]}>
//             <Popup>📍 Your chosen location</Popup>
//           </Marker>
//         )}

//         {filtered.map((p) => (
//           <Marker
//             key={p._id}
//             position={[p.location.coordinates[1], p.location.coordinates[0]]}
//           >
//             <Popup>
//               <strong>{p.title}</strong>
//               <br />
//               ₹{p.rent} - {p.address}
//               {p.distance && <><br />📍 {p.distance} km away</>}
//             </Popup>
//           </Marker>
//         ))}
//       </MapContainer>

//       {/* Cards */}
//       <div className="grid gap-4 md:grid-cols-2">
//         {filtered.map((p) => (
//           <div key={p._id} className="border p-4 rounded shadow">
//             <h3 className="text-xl font-semibold">{p.title}</h3>
//             <p>{p.description}</p>
//             <p><strong>₹{p.rent}</strong> /month</p>
//             <p className="text-sm text-gray-600">{p.address}</p>

//             {p.distance && (
//               <p className="text-blue-600">📍 {p.distance} km from your location</p>
//             )}

//             {/* ✅ selection checkbox */}
//             <div className="mt-2">
//               <label>
//                 <input
//                   type="checkbox"
//                   checked={selected.includes(p._id)}
//                   onChange={() => toggleSelect(p._id)}
//                 />{" "}
//                 Compare
//               </label>
//             </div>

//             {/* ✅ Generate Contract button */}
//             <Link
//               to="/contract-generator"
//               state={{ property: p }}
//               className="inline-block mt-2 px-3 py-1 bg-green-600 text-white rounded"
//             >
//               Generate Contract
//             </Link>
//           </div>
//         ))}
//       </div>

//       {/* ✅ Compare button */}
//       {selected.length >= 2 && (
//         <div className="mt-4">
//           <button
//             onClick={goToPlanner}
//             className="px-6 py-2 bg-green-600 text-white rounded"
//           >
//             Compare in Budget Planner ({selected.length})
//           </button>
//         </div>
//       )}
//     </div>
//   );
// }

// export default StudentDashboard;






// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";   // ✅ added
// import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
// import "leaflet/dist/leaflet.css";
// import "leaflet-defaulticon-compatibility";
// import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";

// // Haversine formula to calculate distance in KM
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

// // Helper to move map programmatically
// function FlyToLocation({ coords }) {
//   const map = useMap();
//   useEffect(() => {
//     if (coords) map.flyTo([coords.lat, coords.lng], 14);
//   }, [coords, map]);
//   return null;
// }

// function StudentDashboard() {
//   const navigate = useNavigate();   // ✅
//   const [properties, setProperties] = useState([]);
//   const [filtered, setFiltered] = useState([]);

//   // Filters
//   const [searchQ, setSearchQ] = useState("");
//   const [minRent, setMinRent] = useState("");
//   const [maxRent, setMaxRent] = useState("");
//   const [userLoc, setUserLoc] = useState(null);

//   // Location search
//   const [locSearch, setLocSearch] = useState("");
//   const [suggestions, setSuggestions] = useState([]);

//   // ✅ new state for selected properties
//   const [selected, setSelected] = useState([]);

//   useEffect(() => {
//     const fetchProperties = async () => {
//       try {
//         const res = await axios.get("http://localhost:5000/api/properties/approved");
//         setProperties(res.data);
//         setFiltered(res.data);
//       } catch (err) {
//         console.error("❌ Error fetching properties:", err);
//       }
//     };
//     fetchProperties();
//   }, []);

//   // ✅ toggle select function
//   const toggleSelect = (id) => {
//     setSelected((prev) =>
//       prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
//     );
//   };

//   // ✅ go to budget planner
// const goToPlanner = () => {
//   // `filtered` = list of property objects after search/filter
//   const selectedProps = filtered.filter(p => selected.includes(p._id));
//   navigate("/budget-planner", { state: { selectedProperties: selectedProps } });
// };

//   // ✅ Filters & Distance
//   useEffect(() => {
//     let list = [...properties];

//     if (searchQ.trim()) {
//       list = list.filter(
//         (p) =>
//           p.title.toLowerCase().includes(searchQ.toLowerCase()) ||
//           p.address.toLowerCase().includes(searchQ.toLowerCase())
//       );
//     }

//     if (minRent) list = list.filter((p) => p.rent >= Number(minRent));
//     if (maxRent) list = list.filter((p) => p.rent <= Number(maxRent));

//     if (userLoc) {
//       list = list.map((p) => {
//         const dist = getDistance(
//           userLoc.lat,
//           userLoc.lng,
//           p.location.coordinates[1],
//           p.location.coordinates[0]
//         );
//         return { ...p, distance: dist };
//       });
//       list.sort((a, b) => a.distance - b.distance);
//     }

//     setFiltered(list);
//   }, [searchQ, minRent, maxRent, properties, userLoc]);

//   // 🌍 Fetch suggestions from Nominatim
//   const handleLocationSearch = async (q) => {
//     setLocSearch(q);
//     if (q.length < 3) {
//       setSuggestions([]);
//       return;
//     }
//     try {
//       const res = await fetch(
//         `https://nominatim.openstreetmap.org/search?format=json&q=${q}, Mumbai`
//       );
//       const data = await res.json();
//       setSuggestions(data);
//     } catch (err) {
//       console.error("❌ Location search failed:", err);
//     }
//   };

//   // Select suggestion → set reference location
//   const handleSelectSuggestion = (sug) => {
//     const coords = { lat: parseFloat(sug.lat), lng: parseFloat(sug.lon) };
//     setUserLoc(coords);
//     setLocSearch(sug.display_name);
//     setSuggestions([]);
//   };

//   return (
//     <div className="p-4">
//       <h2 className="text-2xl font-bold mb-4">🏘️ Available Rentals</h2>

//       {/* Filters */}
//       <div className="mb-4 flex flex-col md:flex-row gap-2">
//         <input
//           type="text"
//           placeholder="Search by title or address..."
//           value={searchQ}
//           onChange={(e) => setSearchQ(e.target.value)}
//           className="border p-2 rounded w-full md:w-1/3"
//         />
//         <input
//           type="number"
//           placeholder="Min Rent"
//           value={minRent}
//           onChange={(e) => setMinRent(e.target.value)}
//           className="border p-2 rounded w-full md:w-1/6"
//         />
//         <input
//           type="number"
//           placeholder="Max Rent"
//           value={maxRent}
//           onChange={(e) => setMaxRent(e.target.value)}
//           className="border p-2 rounded w-full md:w-1/6"
//         />
//       </div>

//       {/* Location Search Box */}
//       <div className="mb-4 relative">
//         <form
//           onSubmit={(e) => {
//             e.preventDefault();
//             if (suggestions.length > 0) {
//               handleSelectSuggestion(suggestions[0]); // pick first suggestion
//             }
//           }}
//           className="flex gap-2"
//         >
//           <input
//             type="text"
//             placeholder="Search location/college/station..."
//             value={locSearch}
//             onChange={(e) => handleLocationSearch(e.target.value)}
//             className="border p-2 rounded w-full"
//           />
//           <button
//             type="submit"
//             className="px-4 py-2 bg-blue-600 text-white rounded"
//           >
//             Search
//           </button>
//         </form>

//         {suggestions.length > 0 && (
//           <ul className="absolute bg-white border w-full mt-1 max-h-40 overflow-y-auto rounded shadow z-10">
//             {suggestions.map((sug, idx) => (
//               <li
//                 key={idx}
//                 className="p-2 hover:bg-gray-100 cursor-pointer"
//                 onClick={() => handleSelectSuggestion(sug)}
//               >
//                 {sug.display_name}
//               </li>
//             ))}
//           </ul>
//         )}
//       </div>

//       {/* Map */}
//       <MapContainer
//         center={[18.5204, 73.8567]}
//         zoom={12}
//         style={{ height: "400px", marginBottom: "1rem" }}
//       >
//         <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

//         {userLoc && <FlyToLocation coords={userLoc} />}
//         {userLoc && (
//           <Marker position={[userLoc.lat, userLoc.lng]}>
//             <Popup>📍 Your chosen location</Popup>
//           </Marker>
//         )}

//         {filtered.map((p) => (
//           <Marker
//             key={p._id}
//             position={[p.location.coordinates[1], p.location.coordinates[0]]}
//           >
//             <Popup>
//               <strong>{p.title}</strong>
//               <br />
//               ₹{p.rent} - {p.address}
//               {p.distance && <><br />📍 {p.distance} km away</>}
//             </Popup>
//           </Marker>
//         ))}
//       </MapContainer>

//       {/* Cards */}
//       <div className="grid gap-4 md:grid-cols-2">
//         {filtered.map((p) => (
//           <div key={p._id} className="border p-4 rounded shadow">
//             <h3 className="text-xl font-semibold">{p.title}</h3>
//             <p>{p.description}</p>
//             <p>
//               <strong>₹{p.rent}</strong> /month
//             </p>
//             <p className="text-sm text-gray-600">{p.address}</p>
//             {p.distance && (
//               <p className="text-blue-600">📍 {p.distance} km from your location</p>
//             )}

//             {/* ✅ selection checkbox */}
//             <div className="mt-2">
//               <label>
//                 <input
//                   type="checkbox"
//                   checked={selected.includes(p._id)}
//                   onChange={() => toggleSelect(p._id)}
//                 />{" "}
//                 Compare
//               </label>
//             </div>
          
//           </div>
//         ))}
//       </div>

//       {/* ✅ Compare button */}
//       {selected.length >= 2 && (
//         <div className="mt-4">
//           <button
//             onClick={goToPlanner}
//             className="px-6 py-2 bg-green-600 text-white rounded"
//           >
//             Compare in Budget Planner ({selected.length})
//           </button>
//         </div>
//       )}
//     </div>
//   );
// }

// export default StudentDashboard;

