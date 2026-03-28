import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db";
import authRoutes from "./routes/authRoutes";
import propertyRoutes from "./routes/propertyRoutes";
import { errorHandler, notFound } from "./middleware/errorMiddleware";

dotenv.config();

//  BACKEND CONNECTION — Connect to MongoDB Atlas
connectDB();

const app = express();

// ── Middleware ─────────────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Routes ─────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/properties", propertyRoutes);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "NestFinder Pro API is running 🏠" });
});

// ── Error Handling ──────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`\n NestFinder Pro Server running on port ${PORT}`);
  console.log(` Environment: ${process.env.NODE_ENV}`);
});

export default app;