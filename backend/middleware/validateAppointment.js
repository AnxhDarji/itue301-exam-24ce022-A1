const mongoose = require("mongoose");

const timeSlots = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
];
const visitTypes = ["in-person", "video"];

function validateAppointment(req, res, next) {
  const body = req.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({
      success: false,
      message: "A JSON request body is required.",
    });
  }

  if (
    typeof body.doctorId !== "string" ||
    !mongoose.isObjectIdOrHexString(body.doctorId)
  ) {
    return res.status(400).json({
      success: false,
      message: "doctorId must be a valid MongoDB ObjectId.",
    });
  }

  if (typeof body.date !== "string" || !body.date.trim()) {
    return res.status(400).json({
      success: false,
      message: "A valid appointment date is required.",
    });
  }

  const dateValue = body.date.trim();
  const appointmentDate = new Date(dateValue);
  const isoDateMatch = dateValue.match(/^(\d{4}-\d{2}-\d{2})(?=$|[T ])/);
  const datePart = isoDateMatch?.[1];
  const parsedDatePart = datePart
    ? new Date(`${datePart}T00:00:00.000Z`)
    : null;
  const isInvalidDate =
    Number.isNaN(appointmentDate.getTime()) ||
    Boolean(
      datePart &&
        (Number.isNaN(parsedDatePart.getTime()) ||
          parsedDatePart.toISOString().slice(0, 10) !== datePart),
    );

  if (isInvalidDate) {
    return res.status(400).json({
      success: false,
      message: "date must be a valid date.",
    });
  }

  appointmentDate.setUTCHours(0, 0, 0, 0);
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  if (appointmentDate < today) {
    return res.status(400).json({
      success: false,
      message: "Appointment date cannot be in the past.",
    });
  }

  if (typeof body.timeSlot !== "string" || !timeSlots.includes(body.timeSlot)) {
    return res.status(400).json({
      success: false,
      message: "timeSlot must be one of the available appointment slots.",
    });
  }

  const visitType = body.visitType === undefined ? "in-person" : body.visitType;
  if (!visitTypes.includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: "visitType must be in-person or video.",
    });
  }

  req.appointmentData = {
    doctorId: body.doctorId,
    date: appointmentDate,
    timeSlot: body.timeSlot,
    visitType,
  };

  return next();
}

module.exports = validateAppointment;
