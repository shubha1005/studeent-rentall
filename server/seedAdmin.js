// seedAdmin.js
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");
const User = require("./models/User");


dotenv.config();

async function seedAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Admin credentials
    const adminEmail = "admin1@gmail.com";
    const adminPassword = "admin@123"; // change if you want
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    // Check if admin exists
    const existing = await User.findOne({ email: adminEmail });
    if (existing) {
      console.log("⚠️ Admin already exists, updating role...");
      existing.role = "admin";
      await existing.save();
      console.log(`✅ Updated ${adminEmail} to admin role`);
    } else {
      // Create fresh admin
      const admin = new User({
        name: "Super Admin",
        email: adminEmail,
        password: hashedPassword,
        role: "admin",
      });
      await admin.save();
      console.log(`✅ Admin created! Email: ${adminEmail}, Password: ${adminPassword}`);
    }

    mongoose.disconnect();
  } catch (err) {
    console.error("❌ Error seeding admin:", err);
    process.exit(1);
  }
}

seedAdmin();
