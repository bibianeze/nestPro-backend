import express from "express";
import {
  getProperties,
  getFeaturedProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
  getAdminProperties,
} from "../controllers/propertyController";
import { protect, adminOnly } from "../middleware/authMiddleware";

const router = express.Router();

// 🔒 PROTECTED — logged in users
router.get("/", protect, getProperties);
router.get("/featured", protect, getFeaturedProperties);
router.get("/:id", protect, getPropertyById);

// 👑 ADMIN ONLY
router.get("/admin/all", protect, adminOnly, getAdminProperties);
router.post("/", protect, adminOnly, createProperty);
router.put("/:id", protect, adminOnly, updateProperty);
router.delete("/:id", protect, adminOnly, deleteProperty);

export default router;