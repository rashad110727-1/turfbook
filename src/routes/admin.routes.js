import express from "express";
import { User } from "../models/User.js";
import { Turf } from "../models/Turf.js";
import { Booking } from "../models/Booking.js";
import { verifyToken, verifyAdmin, authorizeRoles } from "../middleware/auth.js";

const router = express.Router();

// Dashboard stats by role
router.get("/stats/player", verifyToken, async (req, res) => {
  const [totalBookings, paidBookings, spentAgg] = await Promise.all([
    Booking.countDocuments({ player: req.user._id }),
    Booking.countDocuments({ player: req.user._id, paymentStatus: "Paid" }),
    Booking.aggregate([
      { $match: { player: req.user._id, paymentStatus: "Paid" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
  ]);

  res.json({
    totalBookings,
    paidBookings,
    totalSpent: spentAgg[0]?.total || 0,
  });
});

router.get("/stats/owner", verifyToken, authorizeRoles("owner", "admin"), async (req, res) => {
  const match = req.user.role === "admin" ? {} : { owner: req.user._id };
  const [totalTurfs, totalBookings, paidBookings, revAgg] = await Promise.all([
    Turf.countDocuments(match),
    Booking.countDocuments(match),
    Booking.countDocuments({ ...match, paymentStatus: "Paid" }),
    Booking.aggregate([
      { $match: { ...match, paymentStatus: "Paid" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
  ]);

  res.json({
    totalTurfs,
    totalBookings,
    paidBookings,
    totalRevenue: revAgg[0]?.total || 0,
  });
});

router.get("/stats/admin", verifyToken, verifyAdmin, async (req, res) => {
  const [totalUsers, totalTurfs, totalBookings, paidBookings, revAgg] = await Promise.all([
    User.countDocuments(),
    Turf.countDocuments(),
    Booking.countDocuments(),
    Booking.countDocuments({ paymentStatus: "Paid" }),
    Booking.aggregate([
      { $match: { paymentStatus: "Paid" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
  ]);

  res.json({
    totalUsers,
    totalTurfs,
    totalBookings,
    paidBookings,
    totalRevenue: revAgg[0]?.total || 0,
  });
});

router.get("/admin/users", verifyToken, verifyAdmin, async (req, res) => {
  const users = await User.find().select("-passwordHash").sort({ createdAt: -1 });
  res.json({ items: users });
});

router.patch("/admin/users/:id/role", verifyToken, verifyAdmin, async (req, res) => {
  const { role } = req.body;
  if (!["player", "owner", "admin"].includes(role)) {
    return res.status(400).json({ message: "Invalid role." });
  }
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true, runValidators: true }
  ).select("-passwordHash");
  if (!user) return res.status(404).json({ message: "User not found." });
  res.json({ user });
});

router.patch("/admin/users/:id/block", verifyToken, verifyAdmin, async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found." });
  if (user._id.toString() === req.user._id.toString()) {
    return res.status(400).json({ message: "Admin cannot block themselves." });
  }
  user.isBlocked = !user.isBlocked;
  await user.save();
  res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role, isBlocked: user.isBlocked } });
});

router.get("/admin/payments", verifyToken, verifyAdmin, async (req, res) => {
  const payments = await Booking.find({ tranId: { $exists: true, $ne: null } })
    .populate("turf", "name city")
    .populate("player", "name email")
    .sort({ createdAt: -1 });
  res.json({ items: payments });
});

export default router;
