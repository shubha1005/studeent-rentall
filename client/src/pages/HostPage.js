import React, { useState } from "react";
import axios from "axios";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { motion } from "framer-motion";
import "../styles/hostpage.css";

// leaflet marker fix
import L from "leaflet";
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// 🪄 custom bouncing divIcon
const bounceIcon = L.divIcon({
  className: "custom-bounce-icon",
  html: `<div style="width: 24px; height: 24px; background: #3498db; border-radius: 50%; box-shadow: 0 2px 10px rgba(0,0,0,0.3);"></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 24],
});

// helper
function FlyToLocation({ coords }) {
  const map = useMap();
  if (coords) map.flyTo(coords, 15);
  return null;
}

function HostPage() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    address: "",
    rent: "",
  });

  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [msg, setMsg] = useState("");
  const [searchQ, setSearchQ] = useState("");
  const [coords, setCoords] = useState([19.076, 72.8777]); // default mumbai
  const [marker, setMarker] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setImages(files);
    
    // Create preview URLs
    const previews = files.map(file => URL.createObjectURL(file));
    setImagePreviews(previews);
  };

  const handleSearch = async () => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${searchQ}, Mumbai`
      );
      const data = await res.json();
      if (data.length > 0) {
        setSuggestions(data);
        setShowSuggestions(true);
      } else {
        setMsg("❌ Location not found");
        setShowSuggestions(false);
      }
    } catch (err) {
      console.error("Search error:", err);
      setMsg("❌ Search error occurred");
    }
  };

  const handleSelectSuggestion = (sug) => {
    const lat = parseFloat(sug.lat);
    const lon = parseFloat(sug.lon);
    setCoords([lat, lon]);
    setMarker([lat, lon]);
    setSearchQ(sug.display_name);
    setShowSuggestions(false);
    setMsg("✅ Location set on map!");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      if (!marker) {
        setMsg("❌ Please set a location on map");
        return;
      }

      // ✅ build FormData
      const fd = new FormData();
      fd.append("title", formData.title);
      fd.append("description", formData.description);
      fd.append("address", formData.address);
      fd.append("rent", Number(formData.rent));
      fd.append("latitude", marker[0]);
      fd.append("longitude", marker[1]);

      images.forEach((img) => fd.append("images", img)); // multiple files

      await axios.post("http://localhost:5000/api/properties/add", fd, {
        headers: {
          Authorization: token,
          "Content-Type": "multipart/form-data",
        },
      });

      setMsg("✅ Property added successfully!");
      setFormData({ title: "", description: "", address: "", rent: "" });
      setImages([]);
      setImagePreviews([]);
      setSearchQ("");
      setMarker(null);
      
      // Clear file input
      document.getElementById("images").value = "";
    } catch (err) {
      console.error("❌ Error:", err?.response?.data || err.message);
      setMsg(err?.response?.data?.msg || "❌ Error submitting property.");
    }
  };

  return (
    <div className="host-page-container">
      <div className="container">
        <motion.div
          className="form-card"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h2>🏠 Add Rental Property</h2>

          <form onSubmit={handleSubmit} id="propertyForm">
            {/* Title */}
            <div className="form-group">
              <label htmlFor="title">Property Title</label>
              <input
                type="text"
                id="title"
                name="title"
                placeholder="e.g., Cozy 1BHK Near Station"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            {/* Description */}
            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                placeholder="Describe the property, amenities, etc..."
                value={formData.description}
                onChange={handleChange}
              />
            </div>

            {/* Address */}
            <div className="form-group">
              <label htmlFor="address">Address</label>
              <input
                type="text"
                id="address"
                name="address"
                placeholder="Full address in Mumbai"
                value={formData.address}
                onChange={handleChange}
                required
              />
            </div>

            {/* Rent */}
            <div className="form-group">
              <label htmlFor="rent">Rent (INR)</label>
              <input
                type="number"
                id="rent"
                name="rent"
                placeholder="e.g., 15000"
                min="0"
                value={formData.rent}
                onChange={handleChange}
                required
              />
            </div>

            {/* File Upload */}
            <div className="form-group">
              <label htmlFor="images">Upload Images (Multiple)</label>
              <input
                type="file"
                id="images"
                name="images"
                multiple
                accept="image/*"
                className="file-upload"
                onChange={handleFileChange}
              />
              <div className="image-preview" id="imagePreview">
                {imagePreviews.map((preview, index) => (
                  <img key={index} src={preview} alt={`Preview ${index + 1}`} />
                ))}
                {imagePreviews.length === 0 && (
                  <>
                    <img 
                      src="https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80" 
                      alt="Sample Preview 1" 
                    />
                    <img 
                      src="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80" 
                      alt="Sample Preview 2" 
                    />
                  </>
                )}
              </div>
            </div>

            {/* Location Search */}
            <div className="form-group">
              <label>Search Location</label>
              <div className="search-section">
                <input
                  type="text"
                  className="search-input"
                  id="locationSearch"
                  placeholder="e.g., Dadar Station, Mumbai"
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  onFocus={() => searchQ.length >= 3 && setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                />
                <motion.button
                  type="button"
                  className="search-btn"
                  onClick={handleSearch}
                  whileTap={{ scale: 0.95 }}
                >
                  Search
                </motion.button>
              </div>
              
              {showSuggestions && suggestions.length > 0 && (
                <ul className="suggestions" id="suggestions">
                  {suggestions.map((sug, index) => (
                    <li key={index} onClick={() => handleSelectSuggestion(sug)}>
                      {sug.display_name}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Map */}
            <div className="form-group">
              <label>Property Location (Drag the marker to adjust)</label>
              <div className="map-container">
                <MapContainer
                  center={coords}
                  zoom={13}
                  style={{ height: "100%", width: "100%" }}
                >
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <FlyToLocation coords={coords} />
                  {marker && (
                    <Marker
                      position={marker}
                      draggable={true}
                      icon={bounceIcon}
                      eventHandlers={{
                        dragend: (e) => {
                          const latlng = e.target.getLatLng();
                          setMarker([latlng.lat, latlng.lng]);
                          setMsg("📍 Location updated!");
                        },
                      }}
                    />
                  )}
                </MapContainer>
              </div>
            </div>

            {/* Submit Button */}
            <motion.button
              type="submit"
              className="submit-btn"
              whileTap={{ scale: 0.97 }}
            >
              Submit Listing
            </motion.button>
          </form>

          {/* Message */}
          {msg && (
            <motion.div
              id="message"
              className={`message ${msg.includes("✅") || msg.includes("📍") ? "success" : "error"}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {msg}
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

export default HostPage;















// import React, { useState } from "react";
// import axios from "axios";
// import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
// import "leaflet/dist/leaflet.css";
// import { motion } from "framer-motion";

// // leaflet marker fix
// import L from "leaflet";
// delete L.Icon.Default.prototype._getIconUrl;
// L.Icon.Default.mergeOptions({
//   iconRetinaUrl:
//     "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
//   iconUrl:
//     "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
//   shadowUrl:
//     "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
// });

// // 🪄 custom bouncing divIcon
// const bounceIcon = L.divIcon({
//   className: "custom-bounce-icon",
//   html: `<div class="w-6 h-6 bg-blue-600 rounded-full shadow-lg animate-bounce"></div>`,
//   iconSize: [24, 24],
//   iconAnchor: [12, 24],
// });

// // helper
// function FlyToLocation({ coords }) {
//   const map = useMap();
//   if (coords) map.flyTo(coords, 15);
//   return null;
// }

// function HostPage() {
//   const [formData, setFormData] = useState({
//     title: "",
//     description: "",
//     address: "",
//     rent: "",
//   });

//   const [images, setImages] = useState([]); // ✅ new state
//   const [msg, setMsg] = useState("");
//   const [searchQ, setSearchQ] = useState("");
//   const [coords, setCoords] = useState([19.076, 72.8777]); // default mumbai
//   const [marker, setMarker] = useState(null);

//   const handleChange = (e) =>
//     setFormData({ ...formData, [e.target.name]: e.target.value });

//   const handleFileChange = (e) => {
//     setImages(Array.from(e.target.files)); // multiple images
//   };

//   const handleSearch = async () => {
//     try {
//       const res = await fetch(
//         `https://nominatim.openstreetmap.org/search?format=json&q=${searchQ}`
//       );
//       const data = await res.json();
//       if (data.length > 0) {
//         const lat = parseFloat(data[0].lat);
//         const lon = parseFloat(data[0].lon);
//         setCoords([lat, lon]);
//         setMarker([lat, lon]);
//       } else {
//         alert("Location not found");
//       }
//     } catch (err) {
//       console.error("Search error:", err);
//     }
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       const token = localStorage.getItem("token");
//       if (!marker) {
//         setMsg("❌ Please set a location on map");
//         return;
//       }

//       // ✅ build FormData
//       const fd = new FormData();
//       fd.append("title", formData.title);
//       fd.append("description", formData.description);
//       fd.append("address", formData.address);
//       fd.append("rent", Number(formData.rent));
//       fd.append("latitude", marker[0]);
//       fd.append("longitude", marker[1]);

//       images.forEach((img) => fd.append("images", img)); // multiple files

//       await axios.post("http://localhost:5000/api/properties/add", fd, {
//         headers: {
//           Authorization: token,
//           "Content-Type": "multipart/form-data",
//         },
//       });

//       setMsg("✅ Property added successfully!");
//       setFormData({ title: "", description: "", address: "", rent: "" });
//       setImages([]);
//       setSearchQ("");
//       setMarker(null);
//     } catch (err) {
//       console.error("❌ Error:", err?.response?.data || err.message);
//       setMsg(err?.response?.data?.msg || "❌ Error submitting property.");
//     }
//   };

//   return (
//     <motion.div
//       className="max-w-3xl mx-auto mt-8 p-6 bg-white rounded-2xl shadow-xl"
//       initial={{ opacity: 0, y: 20 }}
//       animate={{ opacity: 1, y: 0 }}
//       transition={{ duration: 0.6 }}
//     >
//       <h2 className="text-3xl font-bold mb-6 flex items-center gap-2">
//         🏠 Add Rental Property
//       </h2>

//       <form onSubmit={handleSubmit} className="space-y-4">
//         <input
//           className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition"
//           type="text"
//           name="title"
//           placeholder="Title"
//           value={formData.title}
//           onChange={handleChange}
//           required
//         />
//         <textarea
//           className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition"
//           name="description"
//           placeholder="Description"
//           value={formData.description}
//           onChange={handleChange}
//         />
//         <input
//           className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition"
//           type="text"
//           name="address"
//           placeholder="Address"
//           value={formData.address}
//           onChange={handleChange}
//           required
//         />
//         <input
//           className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition"
//           type="number"
//           name="rent"
//           placeholder="Rent (INR)"
//           value={formData.rent}
//           onChange={handleChange}
//           required
//         />

//         {/* ✅ file upload */}
//         <input
//           type="file"
//           multiple
//           accept="image/*"
//           onChange={handleFileChange}
//           className="w-full p-2 border rounded-xl"
//         />
//         {images.length > 0 && (
//           <div className="flex flex-wrap gap-2 mt-2">
//             {images.map((img, idx) => (
//               <img
//                 key={idx}
//                 src={URL.createObjectURL(img)}
//                 alt="preview"
//                 className="w-24 h-24 object-cover rounded-lg shadow"
//               />
//             ))}
//           </div>
//         )}

//         {/* search row */}
//         <div className="flex gap-2">
//           <input
//             className="flex-1 p-3 border rounded-xl focus:ring-2 focus:ring-green-500 outline-none transition"
//             type="text"
//             placeholder="Search location (e.g. Dadar Station)"
//             value={searchQ}
//             onChange={(e) => setSearchQ(e.target.value)}
//           />
//           <motion.button
//             type="button"
//             className="bg-green-600 text-white px-5 py-2 rounded-xl shadow hover:bg-green-700 focus:ring-2 focus:ring-green-400 transition"
//             whileTap={{ scale: 0.95 }}
//             onClick={handleSearch}
//           >
//             Search
//           </motion.button>
//         </div>

//         {/* map */}
//         <div className="h-80 mt-4 rounded-xl overflow-hidden shadow-lg">
//           <MapContainer
//             center={coords}
//             zoom={13}
//             style={{ height: "100%", width: "100%" }}
//           >
//             <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
//             <FlyToLocation coords={coords} />
//             {marker && (
//               <Marker
//                 position={marker}
//                 draggable={true}
//                 icon={bounceIcon}
//                 eventHandlers={{
//                   dragend: (e) => {
//                     const latlng = e.target.getLatLng();
//                     setMarker([latlng.lat, latlng.lng]);
//                   },
//                 }}
//               />
//             )}
//           </MapContainer>
//         </div>

//         <motion.button
//           type="submit"
//           className="w-full bg-blue-600 text-white px-5 py-3 rounded-xl shadow hover:bg-blue-700 focus:ring-2 focus:ring-blue-400 transition text-lg font-semibold"
//           whileTap={{ scale: 0.97 }}
//         >
//           Submit Listing
//         </motion.button>
//       </form>

//       {msg && (
//         <motion.p
//           className={`mt-5 text-center font-medium ${
//             msg.includes("✅") ? "text-green-600" : "text-red-600"
//           }`}
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//         >
//           {msg}
//         </motion.p>
//       )}
//     </motion.div>
//   );
// }

// export default HostPage;










// import React, { useState } from "react";
// import axios from "axios";
// import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
// import "leaflet/dist/leaflet.css";
// import { motion } from "framer-motion";

// // leaflet marker fix
// import L from "leaflet";
// import "leaflet/dist/leaflet.css";
// delete L.Icon.Default.prototype._getIconUrl;
// L.Icon.Default.mergeOptions({
//   iconRetinaUrl:
//     "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
//   iconUrl:
//     "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
//   shadowUrl:
//     "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
// });
// // 🪄 custom bouncing divIcon
// const bounceIcon = L.divIcon({
//   className: "custom-bounce-icon",
//   html: `<div class="w-6 h-6 bg-blue-600 rounded-full shadow-lg animate-bounce"></div>`,
//   iconSize: [24, 24],
//   iconAnchor: [12, 24],
// });

// // helper
// function FlyToLocation({ coords }) {
//   const map = useMap();
//   if (coords) map.flyTo(coords, 15);
//   return null;
// }

// function HostPage() {
//   const [formData, setFormData] = useState({
//     title: "",
//     description: "",
//     address: "",
//     rent: "",
//   });

//   const [msg, setMsg] = useState("");
//   const [searchQ, setSearchQ] = useState("");
//   const [coords, setCoords] = useState([19.076, 72.8777]); // default mumbai
//   const [marker, setMarker] = useState(null);

//   const handleChange = (e) =>
//     setFormData({ ...formData, [e.target.name]: e.target.value });

//   const handleSearch = async () => {
//     try {
//       const res = await fetch(
//         `https://nominatim.openstreetmap.org/search?format=json&q=${searchQ}`
//       );
//       const data = await res.json();
//       if (data.length > 0) {
//         const lat = parseFloat(data[0].lat);
//         const lon = parseFloat(data[0].lon);
//         setCoords([lat, lon]);
//         setMarker([lat, lon]);
//       } else {
//         alert("Location not found");
//       }
//     } catch (err) {
//       console.error("Search error:", err);
//     }
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       const token = localStorage.getItem("token");
//       if (!marker) {
//         setMsg("❌ Please set a location on map");
//         return;
//       }
//       const payload = {
//         ...formData,
//         rent: Number(formData.rent),
//         latitude: marker[0],
//         longitude: marker[1],
//       };
//       await axios.post("http://localhost:5000/api/properties/add", payload, {
//         headers: { Authorization: token, "Content-Type": "application/json" },
//       });
//       setMsg("✅ Property added successfully!");
//       setFormData({ title: "", description: "", address: "", rent: "" });
//       setSearchQ("");
//       setMarker(null);
//     } catch (err) {
//       console.error("❌ Error:", err?.response?.data || err.message);
//       setMsg(err?.response?.data?.msg || "❌ Error submitting property.");
//     }
//   };

//   return (
//     <motion.div
//       className="max-w-3xl mx-auto mt-8 p-6 bg-white rounded-2xl shadow-xl"
//       initial={{ opacity: 0, y: 20 }}
//       animate={{ opacity: 1, y: 0 }}
//       transition={{ duration: 0.6 }}
//     >
//       <h2 className="text-3xl font-bold mb-6 flex items-center gap-2">
//         🏠 Add Rental Property
//       </h2>

//       <form onSubmit={handleSubmit} className="space-y-4">
//         <input
//           className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition"
//           type="text"
//           name="title"
//           placeholder="Title"
//           value={formData.title}
//           onChange={handleChange}
//           required
//         />
//         <textarea
//           className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition"
//           name="description"
//           placeholder="Description"
//           value={formData.description}
//           onChange={handleChange}
//         />
//         <input
//           className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition"
//           type="text"
//           name="address"
//           placeholder="Address"
//           value={formData.address}
//           onChange={handleChange}
//           required
//         />
//         <input
//           className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition"
//           type="number"
//           name="rent"
//           placeholder="Rent (INR)"
//           value={formData.rent}
//           onChange={handleChange}
//           required
//         />

//         {/* search row */}
//         <div className="flex gap-2">
//           <input
//             className="flex-1 p-3 border rounded-xl focus:ring-2 focus:ring-green-500 outline-none transition"
//             type="text"
//             placeholder="Search location (e.g. Dadar Station)"
//             value={searchQ}
//             onChange={(e) => setSearchQ(e.target.value)}
//           />
//           <motion.button
//             type="button"
//             className="bg-green-600 text-white px-5 py-2 rounded-xl shadow hover:bg-green-700 focus:ring-2 focus:ring-green-400 transition"
//             whileTap={{ scale: 0.95 }}
//             onClick={handleSearch}
//           >
//             Search
//           </motion.button>
//         </div>

//         {/* map */}
//         <div className="h-80 mt-4 rounded-xl overflow-hidden shadow-lg">
//           <MapContainer center={coords} zoom={13} style={{ height: "100%", width: "100%" }}>
//             <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
//             <FlyToLocation coords={coords} />
//             {marker && (
//   <Marker
//     position={marker}
//     draggable={true}
//     icon={bounceIcon}   // use our custom bouncing icon
//     eventHandlers={{
//       dragend: (e) => {
//         const latlng = e.target.getLatLng();
//         setMarker([latlng.lat, latlng.lng]);
//       },
//     }}
//   />
// )}
//           </MapContainer>
//         </div>

//         <motion.button
//           type="submit"
//           className="w-full bg-blue-600 text-white px-5 py-3 rounded-xl shadow hover:bg-blue-700 focus:ring-2 focus:ring-blue-400 transition text-lg font-semibold"
//           whileTap={{ scale: 0.97 }}
//         >
//           Submit Listing
//         </motion.button>
//       </form>

//       {msg && (
//         <motion.p
//           className={`mt-5 text-center font-medium ${
//             msg.includes("✅") ? "text-green-600" : "text-red-600"
//           }`}
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//         >
//           {msg}
//         </motion.p>
//       )}
//     </motion.div>
//   );
// }

// export default HostPage;

















// import React, { useState } from "react";
// import axios from "axios";
// import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
// import "leaflet/dist/leaflet.css";
// import "leaflet-defaulticon-compatibility";
// import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";

// function LocationMarker({ setFormData }) {
//   useMapEvents({
//     click(e) {
//       const { lat, lng } = e.latlng;
//       setFormData(prev => ({
//         ...prev,
//         latitude: lat.toFixed(6),
//         longitude: lng.toFixed(6)
//       }));
//     }
//   });
//   return null;
// }

// function HostPage() {
//   const [formData, setFormData] = useState({
//     title: "",
//     description: "",
//     address: "",
//     rent: "",
//     latitude: "",
//     longitude: ""
//   });

//   const [msg, setMsg] = useState("");

//   const handleChange = (e) => {
//     setFormData({
//       ...formData,
//       [e.target.name]: e.target.value
//     });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     try {
//       const token = localStorage.getItem("token");

//       const { latitude, longitude, ...rest } = formData;
//       const parsedLat = parseFloat(latitude);
//       const parsedLng = parseFloat(longitude);

//       if (isNaN(parsedLat) || isNaN(parsedLng)) {
//         setMsg("❌ Please select a location on the map.");
//         return;
//       }

//       const res = await axios.post("http://localhost:5000/api/properties/add", {
//         ...rest,
//         rent: Number(formData.rent),
//         latitude: parsedLat,
//         longitude: parsedLng
//       }, {
//         headers: {
//           Authorization: token,
//           "Content-Type": "application/json"
//         }
//       });

//       setMsg("✅ Property added successfully!");
//       setFormData({
//         title: "",
//         description: "",
//         address: "",
//         rent: "",
//         latitude: "",
//         longitude: ""
//       });
//     } catch (err) {
//       console.error("❌ Error:", err.response?.data || err.message);
//       setMsg(err.response?.data?.msg || "❌ Error submitting property.");
//     }
//   };

//   return (
//     <div className="max-w-2xl mx-auto mt-10 p-4 border rounded shadow">
//       <h2 className="text-2xl font-bold mb-4">🏠 Add Rental Property</h2>

//       <form onSubmit={handleSubmit} className="space-y-3">
//         <input className="w-full p-2 border rounded" type="text" name="title" placeholder="Title" value={formData.title} onChange={handleChange} required />
//         <textarea className="w-full p-2 border rounded" name="description" placeholder="Description" value={formData.description} onChange={handleChange} />
//         <input className="w-full p-2 border rounded" type="text" name="address" placeholder="Address" value={formData.address} onChange={handleChange} required />
//         <input className="w-full p-2 border rounded" type="number" name="rent" placeholder="Rent (INR)" value={formData.rent} onChange={handleChange} required />

//         <div className="h-64">
//           <MapContainer center={[18.5204, 73.8567]} zoom={13} className="h-full rounded z-0">
//             <TileLayer
//               url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
//               attribution="&copy; OpenStreetMap contributors"
//             />
//             <LocationMarker setFormData={setFormData} />
//             {formData.latitude && formData.longitude && (
//               <Marker position={[formData.latitude, formData.longitude]} />
//             )}
//           </MapContainer>
//         </div>

//         <div className="flex gap-4">
//           <input className="w-full p-2 border rounded" type="text" name="latitude" placeholder="Latitude" value={formData.latitude} onChange={handleChange} readOnly />
//           <input className="w-full p-2 border rounded" type="text" name="longitude" placeholder="Longitude" value={formData.longitude} onChange={handleChange} readOnly />
//         </div>

//         <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700" type="submit">
//           Submit Listing
//         </button>
//       </form>

//       {msg && <p className="mt-4 text-center font-medium">{msg}</p>}
//     </div>
//   );
// }

// export default HostPage;
