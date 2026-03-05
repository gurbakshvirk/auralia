require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const updates = [
  { email: "super@example.com", plainPassword: "987654321" },
  { email: "manager@example.com", plainPassword: "123456789" }
];

async function run() {
  if (!process.env.MONGO_URI) {
    console.error("Error: MONGO_URI not found in .env");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  });

  console.log("Connected to MongoDB.");

  const User = require("./models/User");

  for (const u of updates) {
    const user = await User.findOne({ email: u.email });
    if (!user) {
      console.warn(`User not found for email: ${u.email} — skipping`);
      continue;
    }

    if (typeof user.password === "string" && user.password.startsWith("$2")) {
      console.log(`Already hashed: ${u.email} — skipping`);
      continue;
    }

    const hashed = await bcrypt.hash(u.plainPassword, 10);
    user.password = hashed;
    await user.save();
    console.log(`Updated password (hashed) for ${u.email}`);
  }

  await mongoose.disconnect();
  console.log("Done. Disconnected from MongoDB.");
  process.exit(0);
}

run().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
