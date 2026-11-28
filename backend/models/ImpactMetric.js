import mongoose from "mongoose";

const impactMetricSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 100 },
    value: { type: Number, required: true, min: 0 },
    unit: { type: String, trim: true, maxlength: 40 },
    description: { type: String, trim: true, maxlength: 240 },
    sortOrder: { type: Number, default: 0 },
    public: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export default mongoose.model("ImpactMetric", impactMetricSchema);
