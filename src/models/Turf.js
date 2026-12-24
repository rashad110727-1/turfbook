import mongoose from "mongoose";

const turfSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    sportType: {
      type: String,
      enum: ["Football", "Cricket", "Badminton", "Basketball"],
      required: true,
    },
    pricePerHour: { type: Number, required: true, min: 100 },
    surface: { type: String, default: "Artificial Grass" },
    openHours: { type: String, default: "06:00 AM - 11:00 PM" },
    description: { type: String, required: true, trim: true },
    amenities: { type: [String], default: ["Floodlight", "Parking", "Drinking Water"] },
    slots: {
      type: [String],
      default: [
        "06:00-07:00",
        "07:00-08:00",
        "16:00-17:00",
        "17:00-18:00",
        "18:00-19:00",
        "19:00-20:00",
        "20:00-21:00",
        "21:00-22:00",
      ],
    },
    imageUrl: {
      type: String,
      default: "https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=1200&q=80",
    },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export const Turf = mongoose.model("Turf", turfSchema);
