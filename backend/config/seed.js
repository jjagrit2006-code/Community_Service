import "dotenv/config";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "./db.js";
import { configureEnvironment } from "./env.js";
import Admin from "../models/Admin.js";
import Event from "../models/Event.js";
import ImpactMetric from "../models/ImpactMetric.js";
import Program from "../models/Program.js";
import SocialPost from "../models/SocialPost.js";
import Donation from "../models/Donation.js";

const image = {
  learning: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/Tamil_Nadu_school_kids.jpg/1280px-Tamil_Nadu_school_kids.jpg",
  community: "https://upload.wikimedia.org/wikipedia/commons/8/80/Anganwadi_pre_school.jpg",
  food: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b8/Children_at_a_rural_school_provided_with_lunch_Uttar_Pradesh_India.jpg/1280px-Children_at_a_rural_school_provided_with_lunch_Uttar_Pradesh_India.jpg",
  garden: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Poombarai_village_women.jpg/1280px-Poombarai_village_women.jpg",
  villageLearning: "https://upload.wikimedia.org/wikipedia/commons/c/cf/First-generation_learner_Tribal_Girl_after_completing_school_education%2C_teaching_young_children_from_her_village.jpg",
};

const previousDemoCaptions = [
  "A little curiosity can open up a world of possibility.",
  "When we come together, every act of care matters.",
  "Learning to care for our community and our shared home.",
  "Seva is the kindness we share, one day at a time.",
];
const previousDemoImages = [
  "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=1200&q=85",
];

async function seed() {
  configureEnvironment();
  await connectDatabase();

  const email = (process.env.ADMIN_EMAIL || "admin@snehaashram.org").trim().toLowerCase();
  const existingAdmin = await Admin.findOne({ email });
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin@SnehaAshram2026";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  if (!existingAdmin) {
    if (process.env.NODE_ENV === "production" && !process.env.ADMIN_PASSWORD) {
      throw new Error("Set ADMIN_PASSWORD before creating the first production admin.");
    }
    await Admin.create({
      name: process.env.ADMIN_NAME || "Ashram Administrator",
      email,
      passwordHash,
      role: "superadmin",
      active: true,
    });
  } else {
    // Ensure password and active state match current configuration
    await Admin.updateOne(
      { email },
      { $set: { passwordHash, active: true, name: process.env.ADMIN_NAME || existingAdmin.name || "Ashram Administrator" } }
    );
  }

  const now = new Date();
  const addDays = (days, hour = 10) => {
    const date = new Date(now);
    date.setDate(date.getDate() + days);
    date.setHours(hour, 0, 0, 0);
    return date;
  };
  const programs = [
    { title: "Learning Together", slug: "learning-together", summary: "A welcoming place for children to learn, grow, and imagine a brighter future.", description: "Volunteer-led learning support, reading circles, and creative activities help children build confidence and curiosity.", category: "Education", imageUrl: image.learning, active: true, sortOrder: 1 },
    { title: "Care & Nourishment", slug: "care-and-nourishment", summary: "Nutritious meals and compassionate support for families in our community.", description: "We bring neighbors together through meal support, practical care, and regular community check-ins.", category: "Community care", imageUrl: image.food, active: true, sortOrder: 2 },
    { title: "Green Neighbourhoods", slug: "green-neighbourhoods", summary: "Growing a healthier environment through shared gardens and local action.", description: "Community gardening days invite children and families to learn about sustainability through hands-on work.", category: "Environment", imageUrl: image.garden, active: true, sortOrder: 3 },
  ];
  const events = [
    { title: "Community Seva Day", slug: "community-seva-day", description: "Join neighbours and volunteers for a day of shared service, activities for children, and a community meal.", location: "Maharshi Dayanand Sneha Ashram", startsAt: addDays(18), status: "upcoming", imageUrl: image.villageLearning },
    { title: "A Reading Circle for Every Child", slug: "reading-circle", description: "An afternoon of stories, art, and joyful reading with our learning community.", location: "Ashram Learning Room", startsAt: addDays(34, 15), status: "upcoming", imageUrl: image.learning },
    { title: "Together We Grow", slug: "together-we-grow", description: "Families and volunteers came together to plant and care for our shared garden.", location: "Ashram Community Garden", startsAt: addDays(-20), status: "completed", imageUrl: image.garden },
  ];
  const metrics = [
    { label: "Children supported", value: 240, unit: "+", description: "Growing through learning and care", public: true, sortOrder: 1 },
    { label: "Community meals shared", value: 1800, unit: "+", description: "Made possible by neighbours and volunteers", public: true, sortOrder: 2 },
    { label: "Dedicated volunteers", value: 65, unit: "+", description: "People giving their time with heart", public: true, sortOrder: 3 },
  ];
  const posts = [
    { imageUrl: image.learning, caption: "Illustrative photo: school children learning together in Tamil Nadu.", permalink: "https://www.instagram.com/", active: true, sortOrder: 1 },
    { imageUrl: image.community, caption: "Illustrative photo: an Anganwadi pre-school in India.", permalink: "https://www.instagram.com/", active: true, sortOrder: 2 },
    { imageUrl: image.garden, caption: "Illustrative photo: women working together in a village field.", permalink: "https://www.instagram.com/", active: true, sortOrder: 3 },
    { imageUrl: image.food, caption: "Illustrative photo: children sharing a school meal in Uttar Pradesh.", permalink: "https://www.instagram.com/", active: true, sortOrder: 4 },
  ];

  await SocialPost.updateMany({ caption: { $in: previousDemoCaptions } }, { $set: { active: false } });

  for (const [Model, records] of [[Program, programs], [Event, events], [ImpactMetric, metrics], [SocialPost, posts]]) {
    for (const record of records) {
      const key = record.slug ? { slug: record.slug } : record.label ? { label: record.label } : { imageUrl: record.imageUrl };
      await Model.updateOne(key, { $setOnInsert: record }, { upsert: true });
      if (record.slug && record.imageUrl) {
        await Model.updateOne(
          { slug: record.slug, imageUrl: { $in: previousDemoImages } },
          { $set: { imageUrl: record.imageUrl } }
        );
      }
    }
  }

  const donationExists = await Donation.exists({});
  if (!donationExists) {
    await Donation.create([
      { donorName: "Community supporter", amount: 5000, receivedAt: addDays(-15), method: "Bank transfer", notes: "Sample record", recordedBy: existingAdmin?._id || (await Admin.findOne({ email }))._id, includeInPublicTotal: false },
      { donorName: "Local well-wisher", amount: 2500, receivedAt: addDays(-7), method: "UPI", notes: "Sample record", recordedBy: (await Admin.findOne({ email }))._id, includeInPublicTotal: false },
    ]);
  }

  console.log("==================================================");
  console.log("Maharshi Dayanand Sneha Ashram — Database Seeded");
  console.log("==================================================");
  console.log(`Admin Email / ID: ${email}`);
  console.log(`Admin Password:   ${adminPassword}`);
  console.log("==================================================");
}

seed()
  .catch((error) => {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
