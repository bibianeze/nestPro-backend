import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import User from "../models/User";

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI as string);
    console.log("✅ Connected to MongoDB");

    const existingAdmin = await User.findOne({ email: "admin@nestfinder.com" });
    if (existingAdmin) {
      existingAdmin.role = "admin";
      existingAdmin.isEmailVerified = true;
      await existingAdmin.save();
      console.log("✅ Existing user updated to admin!");
    } else {
      await User.create({
        name: "Admin User",
        email: "admin@nestfinder.com",
        password: "admin123",
        role: "admin",
        isEmailVerified: true,
      });
      console.log("✅ Admin user created successfully!");
    }

    console.log("📧 Email: admin@nestfinder.com");
    console.log("🔑 Password: admin123");

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
};

createAdmin();