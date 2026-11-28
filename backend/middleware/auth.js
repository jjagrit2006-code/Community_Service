import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";

export async function requireAdmin(req, res, next) {
  try {
    if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
      const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
        .split(",")
        .map((origin) => origin.trim());
      const origin = req.get("origin");
      if (origin && !allowedOrigins.includes(origin)) {
        return res.status(403).json({ message: "This request origin is not allowed." });
      }
    }
    const token = req.cookies?.adminToken;
    if (!token) return res.status(401).json({ message: "Please sign in to continue." });
    if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not configured.");

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await Admin.findById(payload.sub);
    if (!admin || !admin.active) {
      return res.status(401).json({ message: "This account is unavailable." });
    }

    req.admin = admin;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Your session has expired. Please sign in again." });
    }
    next(error);
  }
}

export function requireSuperadmin(req, res, next) {
  if (req.admin?.role !== "superadmin") {
    return res.status(403).json({ message: "This action requires a superadmin account." });
  }
  next();
}
