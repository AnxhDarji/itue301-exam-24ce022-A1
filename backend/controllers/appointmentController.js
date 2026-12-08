const { randomUUID } = require("node:crypto");
const mongoose = require("mongoose");
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const appointmentEvents = require("../events/appointmentEvents");

async function createAppointment(req, res) {
  const { doctorId, date, timeSlot, visitType } = req.appointmentData;
  const doctor = await Doctor.findById(doctorId).select(
    "name consultationFee isAvailable",
  );

  if (!doctor || !doctor.isAvailable) {
    return res.status(400).json({
      success: false,
      message: "Doctor does not exist or is unavailable.",
    });
  }

  const existingAppointment = await Appointment.findOne({
    doctorId,
    date,
    timeSlot,
    status: { $ne: "cancelled" },
  }).select("_id");

  if (existingAppointment) {
    return res.status(409).json({
      success: false,
      message: "This doctor already has an appointment at that time.",
    });
  }

  const fee =
    visitType === "video"
      ? Math.round(doctor.consultationFee * 0.8)
      : doctor.consultationFee;

  const appointment = await Appointment.create({
    appointmentNo: `APT-${randomUUID()}`,
    patientId: req.user.id,
    doctorId,
    date,
    timeSlot,
    visitType,
    fee,
  });

  appointmentEvents.emit("appointment-booked", {
    appointmentNo: appointment.appointmentNo,
    doctorName: doctor.name,
    date: appointment.date,
    timeSlot: appointment.timeSlot,
  });

  return res.status(201).json({
    success: true,
    message: "Appointment booked successfully.",
    data: appointment,
  });
}

async function getMyAppointments(req, res) {
  const appointments = await Appointment.find({
    patientId: req.user.id,
  })
    .sort({ date: -1 })
    .populate("doctorId", "name specialization");

  return res.status(200).json({
    success: true,
    count: appointments.length,
    data: appointments,
  });
}

async function cancelAppointment(req, res) {
  const { id } = req.params;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid appointment ID.",
    });
  }

  const appointment = await Appointment.findById(id);

  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: "Appointment not found.",
    });
  }

  if (appointment.patientId.toString() !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: "You can only cancel your own appointments.",
    });
  }

  if (appointment.status !== "booked") {
    return res.status(400).json({
      success: false,
      message: "Only booked appointments can be cancelled.",
    });
  }

  appointment.status = "cancelled";
  await appointment.save();

  return res.status(200).json({
    success: true,
    message: "Appointment cancelled successfully.",
    data: appointment,
  });
}

async function updateAppointmentStatus(req, res) {
  const { id } = req.params;
  const nextStatus = req.body?.status;
  const allowedTransitions = {
    booked: "checked-in",
    "checked-in": "in-consultation",
    "in-consultation": "completed",
  };

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid appointment ID.",
    });
  }

  if (!Object.values(allowedTransitions).includes(nextStatus)) {
    return res.status(400).json({
      success: false,
      message: "Invalid appointment status transition.",
    });
  }

  const appointment = await Appointment.findById(id);

  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: "Appointment not found.",
    });
  }

  if (allowedTransitions[appointment.status] !== nextStatus) {
    return res.status(400).json({
      success: false,
      message: `Appointment cannot move from ${appointment.status} to ${nextStatus}.`,
    });
  }

  appointment.status = nextStatus;
  await appointment.save();

  return res.status(200).json({
    success: true,
    message: "Appointment status updated successfully.",
    data: appointment,
  });
}

module.exports = {
  createAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus,
};
