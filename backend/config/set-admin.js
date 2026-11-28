import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "./db.js";
import { configureEnvironment } from "./env.js";
import Admin from "../models/Admin.js";

async function setAdmin() {
  configureEnvironment();
  await connectDatabase();

  const emails = [
    (process.env.ADMIN_EMAIL || "admin@snehashram.org").trim().toLowerCase(),
    "admin@snehaashram.org",
  ];
  const password = process.env.ADMIN_PASSWORD || "Admin@SnehAshram2026";
  const name = process.env.ADMIN_NAME || "Ashram Administrator";

  const passwordHash = await bcrypt.hash(password, 12);

  for (const email of emails) {
    await Admin.findOneAndUpdate(
      { email },
      {
        $set: {
          name,
          email,
          passwordHash,
          role: "superadmin",
          active: true,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  console.log("==================================================");
  console.log("Admin accounts successfully configured!");
  console.log("==================================================");
  console.log(`Primary Admin ID / Email: ${emails[0]}`);
  console.log(`Alternate Email:          ${emails[1]}`);
  console.log(`Admin Password:           ${password}`);
  console.log("==================================================");
}

setAdmin()
  .catch((err) => {
    console.error("Error setting admin credentials:", err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
