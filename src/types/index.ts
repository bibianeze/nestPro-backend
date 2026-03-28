import { Request } from "express";

// Shared AuthRequest interface used across all controllers and middleware
// Extends Express Request to include the authenticated user
export interface AuthRequest extends Request {
  user?: {
    _id: string;
    name: string;
    email: string;
    role: "user" | "admin";
  };
}