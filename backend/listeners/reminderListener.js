const appointmentEvents = require("../events/appointmentEvents");

async function sendReminder(appointment) {
  const appointmentDate = new Date(appointment.date).toISOString().slice(0, 10);
  const details = `appointment ${appointment.appointmentNo}, doctor ${appointment.doctorName}, date ${appointmentDate}, time slot ${appointment.timeSlot}`;

  try {
    console.log(`[${new Date().toISOString()}] SMS reminder started for ${details}.`);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    console.log(
      `[${new Date().toISOString()}] SMS reminder completed for ${details}.`,
    );
  } catch (error) {
    console.error(
      `[${new Date().toISOString()}] SMS reminder failed for ${details}.`,
      error,
    );
  }
}

function handleAppointmentBooked(appointment) {
  sendReminder(appointment).catch((error) => {
    console.error(
      `[${new Date().toISOString()}] Appointment reminder listener failed.`,
      error,
    );
  });
}

function registerReminderListener() {
  appointmentEvents.on("appointment-booked", handleAppointmentBooked);
}

module.exports = registerReminderListener;
