import { randomBytes } from "node:crypto";

export function configureEnvironment() {
  if (process.env.NODE_ENV === "production") {
    if (!process.env.MONGO_URI) throw new Error("MONGO_URI is required in production.");
    if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is required in production.");
    return;
  }

  process.env.MONGO_URI ||= "mongodb://127.0.0.1:27017/sneha-ashram";
  process.env.JWT_SECRET ||= randomBytes(32).toString("hex");
  process.env.CLIENT_ORIGIN ||= "http://localhost:5173,http://localhost:5174";
}
