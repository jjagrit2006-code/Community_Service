import mongoose from "mongoose";

const donationSchema = new mongoose.Schema(
  {
    donorName: { type: String, trim: true, maxlength: 120 },
    email: { type: String, trim: true, lowercase: true, maxlength: 254 },
    amount: { type: Number, required: true, min: 0 },
    receivedAt: { type: Date, required: true, default: Date.now, index: true },
    method: { type: String, trim: true, maxlength: 80 },
    reference: { type: String, trim: true, maxlength: 160 },
    notes: { type: String, trim: true, maxlength: 1000 },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin", required: true },
    includeInPublicTotal: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("Donation", donationSchema);
