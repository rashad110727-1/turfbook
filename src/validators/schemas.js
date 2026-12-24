import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["player", "owner"]).optional().default("player"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const turfSchema = z.object({
  name: z.string().trim().min(3, "Turf name must be at least 3 characters"),
  city: z.string().trim().min(2, "City is required"),
  address: z.string().trim().min(5, "Address is required"),
  sportType: z.enum(["Football", "Cricket", "Badminton", "Basketball"]),
  pricePerHour: z.coerce.number().min(100, "Price must be at least 100 BDT"),
  surface: z.string().trim().optional().default("Artificial Grass"),
  openHours: z.string().trim().optional().default("06:00 AM - 11:00 PM"),
  description: z.string().trim().min(10, "Description must be at least 10 characters"),
  amenities: z.array(z.string().trim()).optional(),
  slots: z.array(z.string().trim()).min(1).optional(),
  imageUrl: z.string().trim().url("Must be a valid image URL").optional().or(z.literal("")),
});

export const bookingSchema = z.object({
  turfId: z.string().trim().min(1, "Turf ID is required"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  slot: z.string().trim().min(3, "Time slot is required"),
  note: z.string().trim().max(300).optional().default(""),
});

export const validateBody = (schema) => (req, res, next) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    // Zod v4 uses .issues for validation errors
    const firstIssue = parsed.error.issues[0];
    return res.status(400).json({
      message: firstIssue?.message || "Invalid input data",
      issues: parsed.error.issues,
    });
  }
  req.validated = parsed.data;
  next();
};
