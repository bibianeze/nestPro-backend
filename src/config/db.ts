import mongoose from "mongoose";

//  BACKEND CONNECTION — Connects to MongoDB Atlas
export const connectDB = async (): Promise<void> => {
  try {
    const mongoUri = process.env.MONGO_URI;

    if (!mongoUri) {
      throw new Error("MONGO_URI is not defined in .env file");
    }

    const conn = await mongoose.connect(mongoUri);
    console.log(` MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown DB error";
    console.error(` MongoDB connection failed: ${message}`);
    process.exit(1);
  }
};