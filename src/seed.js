import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDB } from "./config/db.js";
import { User } from "./models/User.js";
import { Turf } from "./models/Turf.js";

const run = async () => {
  await connectDB();

  const passwordHash = await bcrypt.hash("Pass1234!", 10);

  const admin = await User.findOneAndUpdate(
    { email: "admin@turfbook.bd" },
    { name: "Admin User", passwordHash, role: "admin", isBlocked: false },
    { upsert: true, new: true }
  );

  const owner = await User.findOneAndUpdate(
    { email: "owner@turfbook.bd" },
    { name: "Karim Turf Owner", passwordHash, role: "owner", isBlocked: false },
    { upsert: true, new: true }
  );

  await User.findOneAndUpdate(
    { email: "player@turfbook.bd" },
    { name: "Rafiq Player", passwordHash, role: "player", isBlocked: false },
    { upsert: true, new: true }
  );

  const count = await Turf.countDocuments();
  if (count === 0) {
    await Turf.insertMany([
      {
        name: "Dhaka Arena Turf",
        city: "Dhaka",
        address: "House 12, Road 27, Dhanmondi",
        sportType: "Football",
        pricePerHour: 2200,
        description: "FIFA-grade artificial grass 7-a-side turf with bright LED floodlights and clean dressing rooms.",
        imageUrl: "https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=1200&q=80",
        owner: owner._id,
      },
      {
        name: "Gulshan Night Kick",
        city: "Dhaka",
        address: "Plot 8, Gulshan Avenue",
        sportType: "Football",
        pricePerHour: 2800,
        description: "Premium rooftop football turf overlooking Gulshan skyline with ample parking.",
        imageUrl: "https://images.unsplash.com/photo-1575361204480-aadea25e6e68?auto=format&fit=crop&w=1200&q=80",
        owner: owner._id,
      },
      {
        name: "Chattogram Cricket Box",
        city: "Chattogram",
        address: "GEC Circle, Nasirabad",
        sportType: "Cricket",
        pricePerHour: 1800,
        description: "Fully netted indoor box cricket pitch with electronic scoreboard and drinking water.",
        imageUrl: "https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1200&q=80",
        owner: owner._id,
      },
      {
        name: "Sylhet Smash Court",
        city: "Sylhet",
        address: "Zindabazar Main Road",
        sportType: "Badminton",
        pricePerHour: 900,
        description: "Wooden indoor badminton court with anti-glare lights and air circulation.",
        imageUrl: "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=1200&q=80",
        owner: owner._id,
      },
      {
        name: "Jashore Green Field",
        city: "Jashore",
        address: "Doratana Bypass Road",
        sportType: "Football",
        pricePerHour: 1400,
        description: "Spacious community football turf with fresh turf mat, gallery seating, and evening lighting.",
        imageUrl: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1200&q=80",
        owner: owner._id,
      },
      {
        name: "Rajshahi Hoop Zone",
        city: "Rajshahi",
        address: "Shaheb Bazar Zero Point",
        sportType: "Basketball",
        pricePerHour: 1200,
        description: "Full-size outdoor synthetic basketball court with night lights and seating.",
        imageUrl: "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1200&q=80",
        owner: owner._id,
      },
      {
        name: "Uttara Strike Pitch",
        city: "Dhaka",
        address: "Sector 11, Road 4",
        sportType: "Cricket",
        pricePerHour: 1900,
        description: "Fast-paced box cricket arena loved by university teams and corporate leagues.",
        imageUrl: "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=1200&q=80",
        owner: owner._id,
      },
    ]);
  }

  console.log("Seed complete! Admin:", admin.email);
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
