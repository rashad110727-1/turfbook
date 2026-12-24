import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    turf: { type: mongoose.Schema.Types.ObjectId, ref: "Turf", required: true },
    player: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    slot: { type: String, required: true }, // e.g. "18:00-19:00"
    amount: { type: Number, required: true, min: 1 },
    note: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["Pending", "Paid", "Approved", "Completed", "Cancelled"],
      default: "Pending",
    },
    paymentStatus: {
      type: String,
      enum: ["Unpaid", "Paid", "Failed", "Cancelled"],
      default: "Unpaid",
    },
    tranId: { type: String, unique: true, sparse: true },
    valId: { type: String, default: "" },
    bankTranId: { type: String, default: "" },
    paymentMethod: { type: String, default: "" },
    paidAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// Compound index helps prevent concurrent duplicate active bookings
bookingSchema.index({ turf: 1, date: 1, slot: 1, status: 1 });

export const Booking = mongoose.model("Booking", bookingSchema);
