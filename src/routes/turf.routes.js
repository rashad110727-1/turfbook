import express from "express";
import mongoose from "mongoose";
import { Turf } from "../models/Turf.js";
import { Booking } from "../models/Booking.js";
import { verifyToken, authorizeRoles } from "../middleware/auth.js";
import { turfSchema, validateBody } from "../validators/schemas.js";

const router = express.Router();

// Server-side search, filter, sort, pagination
router.get("/", async (req, res) => {
  const { search = "", city = "", sport = "", maxPrice = "", sort = "newest" } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(24, Math.max(1, parseInt(req.query.limit, 10) || 6));

  const query = {};
  if (search.trim()) {
    const regex = new RegExp(search.trim(), "i");
    query.$or = [{ name: regex }, { address: regex }, { city: regex }, { sportType: regex }];
  }
  if (city.trim()) query.city = new RegExp(`^${city.trim()}$`, "i");
  if (sport.trim()) query.sportType = sport.trim();
  if (maxPrice && !Number.isNaN(Number(maxPrice))) {
    query.pricePerHour = { $lte: Number(maxPrice) };
  }

  let sortOption = { createdAt: -1 };
  if (sort === "price_asc") sortOption = { pricePerHour: 1 };
  if (sort === "price_desc") sortOption = { pricePerHour: -1 };
  if (sort === "name_asc") sortOption = { name: 1 };

  const [items, total, cities] = await Promise.all([
    Turf.find(query)
      .populate("owner", "name email")
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(limit),
    Turf.countDocuments(query),
    Turf.distinct("city"),
  ]);

  res.json({
    items,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    cities,
  });
});

router.get("/mine", verifyToken, authorizeRoles("owner", "admin"), async (req, res) => {
  const filter = req.user.role === "admin" ? {} : { owner: req.user._id };
  const items = await Turf.find(filter).sort({ createdAt: -1 });
  res.json({ items });
});

router.get("/:id", async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid turf ID." });
  }
  const turf = await Turf.findById(req.params.id).populate("owner", "name email");
  if (!turf) return res.status(404).json({ message: "Turf not found." });

  const date = req.query.date;
  let bookedSlots = [];
  if (date) {
    const activeBookings = await Booking.find({
      turf: turf._id,
      date,
      status: { $in: ["Pending", "Paid", "Approved", "Completed"] },
    }).select("slot");
    bookedSlots = activeBookings.map((b) => b.slot);
  }

  res.json({ turf, bookedSlots });
});

router.post("/", verifyToken, authorizeRoles("owner", "admin"), validateBody(turfSchema), async (req, res) => {
  const data = { ...req.validated, owner: req.user._id };
  if (!data.imageUrl) delete data.imageUrl;
  const turf = await Turf.create(data);
  res.status(201).json({ turf });
});

router.patch("/:id", verifyToken, authorizeRoles("owner", "admin"), validateBody(turfSchema.partial()), async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid turf ID." });
  }
  const turf = await Turf.findById(req.params.id);
  if (!turf) return res.status(404).json({ message: "Turf not found." });

  if (req.user.role !== "admin" && turf.owner.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "You can only edit your own turfs." });
  }

  const updates = { ...req.validated };
  if (updates.imageUrl === "") delete updates.imageUrl;
  Object.assign(turf, updates);
  await turf.save();
  res.json({ turf });
});

router.delete("/:id", verifyToken, authorizeRoles("owner", "admin"), async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid turf ID." });
  }
  const turf = await Turf.findById(req.params.id);
  if (!turf) return res.status(404).json({ message: "Turf not found." });

  if (req.user.role !== "admin" && turf.owner.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "You can only delete your own turfs." });
  }

  await turf.deleteOne();
  res.json({ message: "Turf deleted successfully." });
});

export default router;
