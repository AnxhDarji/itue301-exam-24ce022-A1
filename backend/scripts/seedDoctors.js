require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });

const mongoose = require("mongoose");
const Doctor = require("../models/Doctor");

const doctors = [
  {
    name: "Dr. Asha Patel",
    specialization: "Cardiology",
    consultationFee: 1200,
    isAvailable: true,
  },
  {
    name: "Dr. Rohan Shah",
    specialization: "Dermatology",
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: "Dr. Meera Joshi",
    specialization: "Pediatrics",
    consultationFee: 600,
    isAvailable: false,
  },
];

async function seedDoctors() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not set in the backend .env file");
  }

  await mongoose.connect(process.env.MONGO_URI);

  try {
    let addedCount = 0;

    for (const doctor of doctors) {
      const existingDoctor = await Doctor.findOne({
        name: doctor.name,
        specialization: doctor.specialization,
      });

      if (!existingDoctor) {
        await Doctor.create(doctor);
        addedCount += 1;
      }
    }

    console.log(`Doctor seeding complete. Added ${addedCount} new doctors.`);
  } finally {
    await mongoose.connection.close();
  }
}

seedDoctors().catch((error) => {
  console.error("Error seeding doctors:", error);
  process.exitCode = 1;
});
