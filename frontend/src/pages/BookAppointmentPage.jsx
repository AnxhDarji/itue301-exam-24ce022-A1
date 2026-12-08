import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/api";
import { useAuth } from "../context/auth";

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

function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [isLoadingDoctors, setIsLoadingDoctors] = useState(true);
  const [doctorError, setDoctorError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);
  const [form, setForm] = useState({
    doctorId: "",
    date: "",
    timeSlot: "",
    visitType: "in-person",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let isCurrent = true;

    async function loadDoctors() {
      setIsLoadingDoctors(true);
      setDoctorError("");

      try {
        const response = await api.get("/doctors");
        if (!Array.isArray(response.data)) {
          throw new Error("The doctor list could not be loaded.");
        }
        if (isCurrent) {
          setDoctors(response.data);
        }
      } catch (requestError) {
        if (isCurrent) {
          setDoctorError(
            requestError.message || "Unable to load doctors right now.",
          );
        }
      } finally {
        if (isCurrent) {
          setIsLoadingDoctors(false);
        }
      }
    }

    loadDoctors();
    return () => {
      isCurrent = false;
    };
  }, [reloadCount]);

  const availableDoctors = doctors.filter((doctor) => doctor.isAvailable);
  const selectedDoctor = availableDoctors.find(
    (doctor) => doctor._id === form.doctorId,
  );
  const fee = selectedDoctor
    ? form.visitType === "video"
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null;

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
    setError("");
    setSuccess("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setIsSubmitting(true);

    try {
      const response = await api.post(
        "/appointments",
        {
          doctorId: form.doctorId,
          date: form.date,
          timeSlot: form.timeSlot,
          visitType: form.visitType,
        },
        token,
      );

      setSuccess(
        response.data?.appointmentNo
          ? `Appointment booked. Your appointment number is ${response.data.appointmentNo}.`
          : response.message || "Appointment booked successfully.",
      );
      setForm({
        doctorId: "",
        date: "",
        timeSlot: "",
        visitType: "in-person",
      });
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        navigate("/login", {
          replace: true,
          state: { message: "Your session expired. Please log in again." },
        });
        return;
      }

      setError(
        requestError.status === 409
          ? "That time slot has just been booked. Please choose another time."
          : requestError.message || "Unable to book this appointment.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="content-section">
      <div className="page-heading">
        <p className="eyebrow">Your health, on your schedule</p>
        <h1>Book an appointment</h1>
        <p>Choose an available doctor and a time that works for you.</p>
      </div>

      {doctorError && (
        <div className="form-error request-error" role="alert">
          <span>{doctorError}</span>
          <button
            className="button button-outline button-small"
            onClick={() => setReloadCount((count) => count + 1)}
            type="button"
          >
            Try again
          </button>
        </div>
      )}
      {isLoadingDoctors && (
        <p className="muted-message" role="status">
          Loading available doctors…
        </p>
      )}

      <div className="booking-layout">
        <form className="panel form-stack" onSubmit={handleSubmit}>
          <div className="panel-heading">
            <span className="step-number">01</span>
            <div>
              <h2>Appointment details</h2>
              <p>Choose a doctor, date, time and visit type.</p>
            </div>
          </div>

          <label>
            Doctor
            <select
              disabled={isLoadingDoctors || Boolean(doctorError)}
              name="doctorId"
              onChange={handleChange}
              required
              value={form.doctorId}
            >
              <option value="">
                {isLoadingDoctors
                  ? "Loading available doctors…"
                  : "Select a doctor"}
              </option>
              {availableDoctors.map((doctor) => (
                <option key={doctor._id} value={doctor._id}>
                  {doctor.name} · {doctor.specialization}
                </option>
              ))}
            </select>
          </label>

          {!isLoadingDoctors &&
            !doctorError &&
            availableDoctors.length === 0 && (
              <p className="muted-message">No doctors are currently available.</p>
            )}

          <div className="form-row">
            <label>
              Date
              <input
                min={new Date().toISOString().slice(0, 10)}
                name="date"
                onChange={handleChange}
                required
                type="date"
                value={form.date}
              />
            </label>
            <label>
              Time slot
              <select
                name="timeSlot"
                onChange={handleChange}
                required
                value={form.timeSlot}
              >
                <option value="">Choose a time</option>
                {timeSlots.map((timeSlot) => (
                  <option key={timeSlot} value={timeSlot}>
                    {timeSlot}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <fieldset className="visit-options">
            <legend>Visit type</legend>
            <label className="radio-option">
              <input
                checked={form.visitType === "in-person"}
                name="visitType"
                onChange={handleChange}
                type="radio"
                value="in-person"
              />
              <span>
                <strong>In-person</strong>
                <small>Visit the clinic</small>
              </span>
            </label>
            <label className="radio-option">
              <input
                checked={form.visitType === "video"}
                name="visitType"
                onChange={handleChange}
                type="radio"
                value="video"
              />
              <span>
                <strong>Video</strong>
                <small>Consult from home</small>
              </span>
            </label>
          </fieldset>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          {success && (
            <p className="form-success" role="status">
              {success}
            </p>
          )}
          <button
            className="button button-primary button-wide"
            disabled={
              isSubmitting ||
              isLoadingDoctors ||
              Boolean(doctorError) ||
              availableDoctors.length === 0
            }
            type="submit"
          >
            {isSubmitting ? "Booking…" : "Book appointment"}
          </button>
          <p className="form-note">
            The consultation fee shown is an estimate. The server calculates
            the final fee when booking.
          </p>
        </form>

        <aside className="booking-summary panel">
          <p className="eyebrow">Estimated consultation fee</p>
          {selectedDoctor ? (
            <>
              <h2>₹{fee.toLocaleString("en-IN")}</h2>
              <p>{selectedDoctor.name}</p>
              <span className="specialty-chip">
                {selectedDoctor.specialization}
              </span>
              {form.visitType === "video" && (
                <p className="fee-note">
                  Video visits are 80% of the in-person fee.
                </p>
              )}
            </>
          ) : (
            <p className="summary-placeholder">
              Select a doctor to see the estimated consultation fee.
            </p>
          )}
        </aside>
      </div>
    </section>
  );
}

export default BookAppointmentPage;
