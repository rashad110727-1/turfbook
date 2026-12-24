import express from "express";
import mongoose from "mongoose";
import { Booking } from "../models/Booking.js";
import { Turf } from "../models/Turf.js";
import { verifyToken, authorizeRoles } from "../middleware/auth.js";
import { bookingSchema, validateBody } from "../validators/schemas.js";

const router = express.Router();

// Player creates a Pending booking with double-booking prevention
router.post("/", verifyToken, authorizeRoles("player", "admin"), validateBody(bookingSchema), async (req, res) => {
  const { turfId, date, slot, note } = req.validated;

  if (!mongoose.Types.ObjectId.isValid(turfId)) {
    return res.status(400).json({ message: "Invalid turf ID." });
  }

  const turf = await Turf.findById(turfId);
  if (!turf) return res.status(404).json({ message: "Turf not found." });

  if (!turf.slots.includes(slot)) {
    return res.status(400).json({ message: "Selected time slot is not offered for this turf." });
  }

  // Server-enforced business rule: NO DOUBLE BOOKING
  const existingBooking = await Booking.findOne({
    turf: turf._id,
    date,
    slot,
    status: { $in: ["Pending", "Paid", "Approved", "Completed"] },
  });

  if (existingBooking) {
    return res.status(409).json({
      message: "This slot is already booked for the selected date. Please pick another slot.",
    });
  }

  const booking = await Booking.create({
    turf: turf._id,
    player: req.user._id,
    owner: turf.owner,
    date,
    slot,
    amount: turf.pricePerHour,
    note,
    status: "Pending",
    paymentStatus: "Unpaid",
  });

  res.status(201).json({ booking });
});

router.get("/my", verifyToken, async (req, res) => {
  const bookings = await Booking.find({ player: req.user._id })
    .populate("turf", "name city sportType imageUrl pricePerHour")
    .sort({ createdAt: -1 });
  res.json({ items: bookings });
});

router.get("/owner", verifyToken, authorizeRoles("owner", "admin"), async (req, res) => {
  const filter = req.user.role === "admin" ? {} : { owner: req.user._id };
  const bookings = await Booking.find(filter)
    .populate("turf", "name city sportType")
    .populate("player", "name email")
    .sort({ createdAt: -1 });
  res.json({ items: bookings });
});

router.patch("/:id/status", verifyToken, async (req, res) => {
  const { status } = req.body;
  const validStatuses = ["Pending", "Paid", "Approved", "Completed", "Cancelled"];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid booking status." });
  }

  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: "Booking not found." });

  const userId = req.user._id.toString();
  const isOwner = booking.owner.toString() === userId;
  const isPlayer = booking.player.toString() === userId;
  const isAdmin = req.user.role === "admin";

  if (!isAdmin && !isOwner && !isPlayer) {
    return res.status(403).json({ message: "Not authorized to update this booking." });
  }

  if (isPlayer && !isAdmin && !isOwner) {
    if (status !== "Cancelled" || booking.status !== "Pending") {
      return res.status(403).json({ message: "Players can only cancel Pending bookings." });
    }
  }

  if (isOwner && !isAdmin) {
    const allowedTransitions = {
      Paid: ["Approved", "Cancelled"],
      Approved: ["Completed", "Cancelled"],
      Pending: ["Cancelled"],
    };
    if (!allowedTransitions[booking.status]?.includes(status)) {
      return res.status(400).json({
        message: `Cannot move booking from ${booking.status} to ${status}.`,
      });
    }
  }

  booking.status = status;
  if (status === "Cancelled" && booking.paymentStatus === "Unpaid") {
    booking.paymentStatus = "Cancelled";
  }
  await booking.save();

  res.json({ booking });
});

router.delete("/:id", verifyToken, async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: "Booking not found." });

  const isOwnerOfBooking = booking.player.toString() === req.user._id.toString();
  if (req.user.role !== "admin" && !isOwnerOfBooking) {
    return res.status(403).json({ message: "You can only delete your own booking." });
  }
  if (req.user.role !== "admin" && booking.status !== "Pending") {
    return res.status(400).json({ message: "Only Pending bookings can be deleted." });
  }

  await booking.deleteOne();
  res.json({ message: "Booking deleted successfully." });
});

export default router;
