import mongoose from "mongoose";

const volunteerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    location: { type: String, trim: true, maxlength: 160 },
    interests: [{ type: String, trim: true, maxlength: 80 }],
    availability: { type: String, trim: true, maxlength: 200 },
    message: { type: String, trim: true, maxlength: 2000 },
    status: {
      type: String,
      enum: ["new", "contacted", "accepted", "declined"],
      default: "new",
      index: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Volunteer", volunteerSchema);
