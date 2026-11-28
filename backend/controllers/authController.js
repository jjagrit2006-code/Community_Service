import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 8 * 60 * 60 * 1000,
  path: "/",
};

export async function login(req, res) {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  const admin = await Admin.findOne({ email }).select("+passwordHash");

  if (!admin || !admin.active || !(await bcrypt.compare(password, admin.passwordHash))) {
    return res.status(401).json({ message: "Email or password is incorrect." });
  }
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not configured.");

  const token = jwt.sign({ sub: admin.id }, process.env.JWT_SECRET, { expiresIn: "8h" });
  res.cookie("adminToken", token, cookieOptions);
  res.json({ admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role } });
}

export function logout(req, res) {
  res.clearCookie("adminToken", { ...cookieOptions, maxAge: undefined });
  res.status(204).end();
}

export function currentAdmin(req, res) {
  const { id, name, email, role } = req.admin;
  res.json({ admin: { id, name, email, role } });
}
