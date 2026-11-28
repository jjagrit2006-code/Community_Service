import mongoose from "mongoose";

const socialPostSchema = new mongoose.Schema(
  {
    imageUrl: { type: String, required: true, trim: true, maxlength: 1000 },
    caption: { type: String, trim: true, maxlength: 1000 },
    permalink: { type: String, trim: true, maxlength: 1000 },
    publishedAt: { type: Date, default: Date.now },
    active: { type: Boolean, default: true, index: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("SocialPost", socialPostSchema);
