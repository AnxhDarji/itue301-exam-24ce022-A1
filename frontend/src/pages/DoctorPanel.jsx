import { useState } from "react";

const initialAppointments = [
  {
    appointmentNo: "MS-DEMO-101",
    patientName: "Jordan Lee",
    timeSlot: "09:30",
    status: "booked",
  },
  {
    appointmentNo: "MS-DEMO-102",
    patientName: "Taylor Morgan",
    timeSlot: "10:00",
    status: "checked-in",
  },
  {
    appointmentNo: "MS-DEMO-103",
    patientName: "Sam Rivera",
    timeSlot: "11:00",
    status: "completed",
  },
];

const nextStatuses = {
  booked: ["checked-in"],
  "checked-in": ["in-consultation"],
  "in-consultation": ["completed"],
  completed: [],
};

function DoctorPanel() {
  const [appointments, setAppointments] = useState(initialAppointments);
  const [selectedStatuses, setSelectedStatuses] = useState({
    "MS-DEMO-101": "checked-in",
    "MS-DEMO-102": "in-consultation",
  });
  const [message, setMessage] = useState("");

  function updateStatus(appointmentNo) {
    const nextStatus = selectedStatuses[appointmentNo];
    if (!nextStatus) return;

    setAppointments((currentAppointments) =>
      currentAppointments.map((appointment) =>
        appointment.appointmentNo === appointmentNo
          ? { ...appointment, status: nextStatus }
          : appointment,
      ),
    );
    setSelectedStatuses((currentStatuses) => ({
      ...currentStatuses,
      [appointmentNo]: nextStatuses[nextStatus]?.[0] || "",
    }));
    setMessage("Sample appointment status updated locally.");
  }

  return (
    <section className="content-section">
      <div className="page-heading">
        <p className="eyebrow">Doctor workspace</p>
        <h1>Appointment panel</h1>
        <p>Review today’s schedule and move visits through their next step.</p>
      </div>

      <div className="demo-notice">
        No doctor appointment-list API is available yet. These sample rows
        update locally and are not saved to the backend.
      </div>

      <div className="panel schedule-panel">
        <div className="panel-heading">
          <div>
            <h2>Today’s appointments</h2>
            <p>{appointments.length} sample visits</p>
          </div>
          <span className="date-chip">
            {new Intl.DateTimeFormat("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }).format(new Date())}
          </span>
        </div>

        <div className="schedule-list">
          {appointments.map((appointment) => {
            const options = nextStatuses[appointment.status] || [];

            return (
              <article className="schedule-row" key={appointment.appointmentNo}>
                <time>{appointment.timeSlot}</time>
                <div className="schedule-patient">
                  <strong>{appointment.patientName}</strong>
                  <span>{appointment.appointmentNo}</span>
                </div>
                <span
                  className={`status-pill status-${appointment.status.replaceAll(
                    " ",
                    "-",
                  )}`}
                >
                  {appointment.status}
                </span>
                {options.length > 0 ? (
                  <div className="status-editor">
                    <select
                      aria-label={`Next status for ${appointment.patientName}`}
                      onChange={(event) =>
                        setSelectedStatuses((currentStatuses) => ({
                          ...currentStatuses,
                          [appointment.appointmentNo]: event.target.value,
                        }))
                      }
                      value={
                        selectedStatuses[appointment.appointmentNo] || ""
                      }
                    >
                      {options.map((status) => (
                        <option key={status} value={status}>
                          Move to {status}
                        </option>
                      ))}
                    </select>
                    <button
                      className="button button-outline button-small"
                      onClick={() => updateStatus(appointment.appointmentNo)}
                      type="button"
                    >
                      Update
                    </button>
                  </div>
                ) : (
                  <span className="schedule-done">No further updates</span>
                )}
              </article>
            );
          })}
        </div>
        {message && (
          <p className="form-success" role="status">
            {message}
          </p>
        )}
      </div>
    </section>
  );
}

export default DoctorPanel;
