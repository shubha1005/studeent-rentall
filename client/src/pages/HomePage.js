import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import "../styles/homepage2.css";

const HomePage = () => {
  const navigate = useNavigate();
  const [currentFeature, setCurrentFeature] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  const features = [
    { icon: "🔍", text: "Smart Search", color: "#FF6B6B" },
    { icon: "💰", text: "Budget Friendly", color: "#4ECDC4" },
    { icon: "🏠", text: "Verified Hosts", color: "#45B7D1" },
    { icon: "⚡", text: "Instant Booking", color: "#FFBE0B" }
  ];

  useEffect(() => {
    setIsVisible(true);
    const interval = setInterval(() => {
      setCurrentFeature((prev) => (prev + 1) % features.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="welcome-container">
      {/* Animated Background */}
      <div className="animated-bg">
        <div className="floating-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
          <div className="shape shape-4"></div>
        </div>
      </div>

      {/* Main Content */}
      <motion.div 
        className="hero-section"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        {/* Animated Title */}
        <motion.h1 className="main-title">
          <span className="title-word title-word-1">FIND</span>
          <span className="title-word title-word-2">YOUR</span>
          <span className="title-word title-word-3">PERFECT</span>
          <span className="title-word title-word-4">Home</span>
        </motion.h1>

        <motion.p className="subtitle">
          Where students find their home away from home
        </motion.p>

        {/* Rotating Feature Display */}
        <div className="feature-display">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentFeature}
              className="feature-item"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.2 }}
              transition={{ duration: 0.5 }}
              style={{ color: features[currentFeature].color }}
            >
              <span className="feature-icon">{features[currentFeature].icon}</span>
              <span className="feature-text">{features[currentFeature].text}</span>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Action Buttons */}
        <motion.div 
          className="action-buttons"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
        >
          <motion.button
            className="btn primary"
            onClick={() => navigate("/student-dashboard")}
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
          >
            🚀 BROWSE LISTINGS
          </motion.button>

          <motion.button
            className="btn secondary"
            onClick={() => navigate("/login")}
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
          >
            🔑 LOGIN
          </motion.button>

          <motion.button
            className="btn tertiary"
            onClick={() => navigate("/register")}
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
          >
            ✨ GET STARTED
          </motion.button>
        </motion.div>

        {/* Stats Counter */}
        <motion.div 
          className="stats"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.8 }}
        >
          <div className="stat-item">
            <div className="stat-number">500+</div>
            <div className="stat-label">Happy Students</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">200+</div>
            <div className="stat-label">Verified Properties</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">24/7</div>
            <div className="stat-label">Support</div>
          </div>
        </motion.div>
      </motion.div>

      {/* Scroll Indicator */}
      <motion.div 
        className="scroll-indicator"
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <div className="scroll-arrow">↓</div>
        <div className="scroll-text">Scroll for magic</div>
      </motion.div>
    </div>
  );
};

export default HomePage;






// import React from "react";
// import { Button } from "../components/ui/button";
// import { cn } from "../lib/utils";
// import { useNavigate } from "react-router-dom";

// const HomePage = () => {
//   const navigate = useNavigate();

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-blue-100 to-white">
//       <div className="max-w-5xl mx-auto px-4 py-20 text-center">
//         <h1 className="text-4xl md:text-6xl font-bold text-blue-800 mb-4">
//           Find Your Perfect Student Rental
//         </h1>
//         <p className="text-lg text-gray-600 mb-8">
//           Search, compare, and connect with landlords — all in one place.
//         </p>

//         <div className="flex flex-wrap justify-center gap-4">
//           {/* Browse Listings */}
//           <Button
//             onClick={() => navigate("/student-dashboard")}
//             className="bg-blue-600 hover:bg-blue-700 text-white text-lg px-6 py-3 rounded-xl shadow-md"
//           >
//             Browse Listings
//           </Button>

//           {/* Post a Property */}
//           <Button
//             onClick={() => navigate("/host")}
//             variant="outline"
//             className="text-blue-600 border-blue-600 hover:bg-blue-100 text-lg px-6 py-3 rounded-xl"
//           >
//             Post a Property
//           </Button>

//           {/* Register */}
//           <Button
//             onClick={() => navigate("/register")}
//             className="bg-blue-600 hover:bg-blue-700 text-white text-lg px-6 py-3 rounded-xl shadow-md"
//           >
//             Register
//           </Button>

//           {/* Login */}
//           <Button
//             onClick={() => navigate("/login")}
//             variant="outline"
//             className="text-blue-600 border-blue-600 hover:bg-blue-100 text-lg px-6 py-3 rounded-xl"
//           >
//             Login
//           </Button>
//         </div>
//       </div>

//       <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto px-4">
//         {[
//           {
//             title: "Verified Listings",
//             desc: "All properties are verified to keep you safe.",
//           },
//           {
//             title: "Student-Friendly",
//             desc: "Affordable options tailored for students.",
//           },
//           {
//             title: "Easy Contact",
//             desc: "Chat directly with property owners.",
//           },
//         ].map((feature, index) => (
//           <div
//             key={index}
//             className="bg-white p-6 rounded-2xl shadow-md border"
//           >
//             <h3 className="text-xl font-semibold text-blue-700 mb-2">
//               {feature.title}
//             </h3>
//             <p className="text-gray-600">{feature.desc}</p>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// };

// export default HomePage;
