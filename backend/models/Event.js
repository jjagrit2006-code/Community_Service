import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    location: { type: String, required: true, trim: true, maxlength: 240 },
    startsAt: { type: Date, required: true, index: true },
    endsAt: { type: Date },
    imageUrl: { type: String, trim: true, maxlength: 1000 },
    status: {
      type: String,
      enum: ["upcoming", "completed", "cancelled"],
      default: "upcoming",
      index: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Event", eventSchema);
