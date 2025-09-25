import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import "../styles/register.css";

function RegisterPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ 
      ...formData, 
      [e.target.name]: e.target.value 
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      const res = await axios.post("http://localhost:5000/api/auth/register", formData);
      setSuccess("✅ Registration successful! Redirecting to login...");
      
      // Redirect to login after a short delay
      setTimeout(() => {
        navigate("/login");
      }, 2000);

    } catch (err) {
      setError(err.response?.data?.msg || "Registration failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleDemoFill = (role) => {
    const demoData = {
      name: `Demo ${role.charAt(0).toUpperCase() + role.slice(1)}`,
      email: `${role}@demo.com`,
      password: "demo123",
      role: role
    };
    setFormData(demoData);
  };

  return (
    <div className="register-container">
      <div className="container">
        <motion.div 
          className="register-card"
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, type: "spring" }}
        >
          <div className="logo">
            <i className="fas fa-user-plus"></i>
          </div>
          <h2>Create Account</h2>
          <p className="subtitle">Join our rental community today</p>

          {/* Demo Fill Buttons */}
          <div className="demo-buttons">
            <motion.button 
              className="demo-btn student"
              onClick={() => handleDemoFill('student')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              👨‍🎓 Fill Student Form
            </motion.button>
            <motion.button 
              className="demo-btn landlord"
              onClick={() => handleDemoFill('landlord')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              👨‍💼 Fill Landlord Form
            </motion.button>
          </div>

          <form onSubmit={handleSubmit} id="registerForm">
            {error && (
              <motion.div 
                className="message error"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                {error}
              </motion.div>
            )}

            {success && (
              <motion.div 
                className="message success"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                {success}
              </motion.div>
            )}

            <div className="form-group">
              <label htmlFor="name">
                <i className="fas fa-user"></i> Full Name
              </label>
              <div className="input-wrapper">
                <input 
                  type="text" 
                  id="name" 
                  name="name" 
                  placeholder="Enter your full name" 
                  required 
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={isLoading}
                />
                <i className="fas fa-user input-icon"></i>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="email">
                <i className="fas fa-envelope"></i> Email Address
              </label>
              <div className="input-wrapper">
                <input 
                  type="email" 
                  id="email" 
                  name="email" 
                  placeholder="Enter your email" 
                  required 
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={isLoading}
                />
                <i className="fas fa-envelope input-icon"></i>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">
                <i className="fas fa-lock"></i> Password
              </label>
              <div className="input-wrapper">
                <input 
                  type={showPassword ? "text" : "password"} 
                  id="password" 
                  name="password" 
                  placeholder="Create a strong password" 
                  required 
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={handleChange}
                  disabled={isLoading}
                />
                <i className="fas fa-lock input-icon"></i>
                <button 
                  type="button" 
                  className="password-toggle" 
                  onClick={togglePasswordVisibility}
                  disabled={isLoading}
                >
                  <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="role">
                <i className="fas fa-user-tag"></i> Account Type
              </label>
              <div className="input-wrapper">
                <select 
                  id="role" 
                  name="role" 
                  required
                  value={formData.role}
                  onChange={handleChange}
                  disabled={isLoading}
                >
                  <option value="student">Student (Renter)</option>
                  <option value="landlord">Landlord (Property Owner)</option>
                </select>
                <i className="fas fa-user-tag role-icon"></i>
              </div>
            </div>

            <motion.button 
              type="submit" 
              className={`register-btn ${isLoading ? 'loading' : ''}`}
              disabled={isLoading}
              whileHover={!isLoading ? { scale: 1.02, y: -2 } : {}}
              whileTap={!isLoading ? { scale: 0.98 } : {}}
            >
              {isLoading ? (
                <>
                  <div className="loading-spinner"></div>
                  <span>Creating Account...</span>
                </>
              ) : (
                <span>Sign Up</span>
              )}
            </motion.button>

            <div className="links">
              <p>Already have an account? <Link to="/login">Login here</Link></p>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}

export default RegisterPage;











//  import React, { useState } from "react";
// import axios from "axios";
// import { Button } from "../components/ui/button";

// function RegisterPage() {
//   const [formData, setFormData] = useState({
//     name: "",
//     email: "",
//     password: "",
//     role: "student",
//   });

//   const [message, setMessage] = useState("");
//   const [error, setError] = useState("");

//   const handleChange = (e) => {
//     setFormData({ 
//       ...formData, 
//       [e.target.name]: e.target.value 
//     });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setMessage("");
//     setError("");

//     try {
//       const res = await axios.post("http://localhost:5000/api/auth/register", formData);
//       setMessage(res.data.msg);
//       setFormData({ name: "", email: "", password: "", role: "student" });
//     } catch (err) {
//       setError(err.response?.data?.msg || "Something went wrong");
//     }
//   };

//   return (
//     <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow-lg">
//       <h2 className="text-2xl font-bold mb-4">Register</h2>

//       {message && <p className="text-green-600 mb-4">{message}</p>}
//       {error && <p className="text-red-600 mb-4">{error}</p>}

//       <form onSubmit={handleSubmit} className="space-y-4">
//         <input
//           type="text"
//           name="name"
//           placeholder="Full Name"
//           value={formData.name}
//           onChange={handleChange}
//           required
//           className="w-full p-2 border rounded"
//         />

//         <input
//           type="email"
//           name="email"
//           placeholder="Email Address"
//           value={formData.email}
//           onChange={handleChange}
//           required
//           className="w-full p-2 border rounded"
//         />

//         <input
//           type="password"
//           name="password"
//           placeholder="Password"
//           value={formData.password}
//           onChange={handleChange}
//           required
//           className="w-full p-2 border rounded"
//         />

//         <select
//           name="role"
//           value={formData.role}
//           onChange={handleChange}
//           className="w-full p-2 border rounded"
//         >
//           <option value="student">Student</option>
//           <option value="landlord">Landlord</option>
//         </select>

//         <Button type="submit" className="w-full">Register</Button>
//       </form>
//     </div>
//   );
// }

// export default RegisterPage;
