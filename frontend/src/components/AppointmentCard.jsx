function formatDate(date) {
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsedDate);
}

function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const statusClass = status.toLowerCase().replaceAll(" ", "-");

  return (
    <article className="appointment-card">
      <div className="appointment-card-top">
        <div>
          <p className="eyebrow">Appointment</p>
          <h3>{appointmentNo}</h3>
        </div>
        <span className={`status-pill status-${statusClass}`}>{status}</span>
      </div>

      <div className="appointment-doctor">
        <span className="doctor-avatar" aria-hidden="true">
          {doctorName?.charAt(0) || "D"}
        </span>
        <div>
          <p className="muted-label">Your doctor</p>
          <strong>{doctorName}</strong>
        </div>
        {visitType === "video" && <span className="video-tag">VIDEO</span>}
      </div>

      <div className="appointment-details">
        <div>
          <span className="muted-label">Date</span>
          <strong>{formatDate(date)}</strong>
        </div>
        <div>
          <span className="muted-label">Time</span>
          <strong>{timeSlot}</strong>
        </div>
        <div>
          <span className="muted-label">Visit type</span>
          <strong>{visitType === "video" ? "Video consultation" : "In-person"}</strong>
        </div>
        <div>
          <span className="muted-label">Fee</span>
          <strong>₹{Number(fee).toLocaleString("en-IN")}</strong>
        </div>
      </div>

      {status === "booked" && (
        <button
          className="button button-danger button-small cancel-button"
          onClick={onCancel}
          type="button"
        >
          Cancel appointment
        </button>
      )}
    </article>
  );
}

export default AppointmentCard;
