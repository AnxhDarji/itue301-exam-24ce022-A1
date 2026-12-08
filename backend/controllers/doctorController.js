const mongoose = require("mongoose");
const Doctor = require("../models/Doctor");
const {
  doctorCache,
  DOCTOR_LIST_CACHE_KEY,
} = require("../utils/doctorCache");

const doctorFields = "name specialization consultationFee isAvailable";
const editableFields = [
  "name",
  "specialization",
  "consultationFee",
  "isAvailable",
];

async function getDoctors(req, res) {
  const cachedResponse = doctorCache.get(DOCTOR_LIST_CACHE_KEY);

  if (cachedResponse) {
    return res
      .set("X-Cache", "HIT")
      .status(200)
      .json(cachedResponse);
  }

  const doctors = await Doctor.find().select(doctorFields).lean();
  const responseBody = {
    success: true,
    count: doctors.length,
    data: doctors.map((doctor) => ({
      ...doctor,
      _id: doctor._id.toString(),
    })),
  };

  doctorCache.set(DOCTOR_LIST_CACHE_KEY, responseBody);

  return res
    .set("X-Cache", "MISS")
    .status(200)
    .json(responseBody);
}

async function updateDoctor(req, res) {
  const { id } = req.params;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid doctor ID.",
    });
  }

  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({
      success: false,
      message: "Provide doctor details to update.",
    });
  }

  const updates = {};
  for (const field of editableFields) {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      updates[field] = req.body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      success: false,
      message: "Provide at least one editable doctor field.",
    });
  }

  const doctor = await Doctor.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  }).select(doctorFields);

  if (!doctor) {
    return res.status(404).json({
      success: false,
      message: "Doctor not found.",
    });
  }

  doctorCache.del(DOCTOR_LIST_CACHE_KEY);

  return res.status(200).json({
    success: true,
    message: "Doctor updated successfully.",
    data: doctor,
  });
}

module.exports = { getDoctors, updateDoctor };
