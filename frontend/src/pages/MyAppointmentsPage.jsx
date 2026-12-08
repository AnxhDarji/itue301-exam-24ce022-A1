import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/api";
import AppointmentCard from "../components/AppointmentCard";
import { useAuth } from "../context/auth";

function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [reloadCount, setReloadCount] = useState(0);
  const [statusFilter, setStatusFilter] = useState("all");
  const [visitFilter, setVisitFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [cancelError, setCancelError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    let isCurrent = true;

    async function loadAppointments() {
      setIsLoading(true);
      setLoadError("");

      try {
        const response = await api.get("/appointments/my", token);
        if (!Array.isArray(response.data)) {
          throw new Error("The appointment list could not be loaded.");
        }

        const loadedAppointments = response.data.map((appointment) => ({
          ...appointment,
          doctorName: appointment.doctorId?.name || "Doctor",
        }));

        if (isCurrent) {
          setAppointments(loadedAppointments);
        }
      } catch (requestError) {
        if (!isCurrent) return;

        if (requestError.status === 401) {
          logout();
          navigate("/login", {
            replace: true,
            state: { message: "Your session expired. Please log in again." },
          });
          return;
        }

        setLoadError(
          requestError.message || "Unable to load your appointments.",
        );
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    }

    loadAppointments();
    return () => {
      isCurrent = false;
    };
  }, [token, logout, navigate, reloadCount]);

  const visibleAppointments = appointments.filter((appointment) => {
    const statusMatches =
      statusFilter === "all" || appointment.status === statusFilter;
    const visitMatches =
      visitFilter === "all" || appointment.visitType === visitFilter;
    return statusMatches && visitMatches;
  });

  async function cancelAppointment(appointmentId) {
    setCancelError("");
    setCancellingId(appointmentId);

    try {
      const response = await api.patch(
        `/appointments/${appointmentId}/cancel`,
        undefined,
        token,
      );
      setAppointments((currentAppointments) =>
        currentAppointments.map((appointment) =>
          appointment._id === appointmentId
            ? {
                ...appointment,
                status: response.data?.status || "cancelled",
              }
            : appointment,
        ),
      );
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        navigate("/login", {
          replace: true,
          state: { message: "Your session expired. Please log in again." },
        });
        return;
      }

      setCancelError(
        requestError.message || "Unable to cancel this appointment.",
      );
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <section className="content-section">
      <div className="page-heading">
        <p className="eyebrow">Your care at a glance</p>
        <h1>My appointments</h1>
        <p>Review and manage your upcoming clinic visits.</p>
      </div>

      <div className="filter-bar">
        <label>
          Status
          <select
            onChange={(event) => setStatusFilter(event.target.value)}
            value={statusFilter}
          >
            <option value="all">All statuses</option>
            <option value="booked">Booked</option>
            <option value="checked-in">Checked-in</option>
            <option value="in-consultation">In consultation</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>
        <label>
          Visit type
          <select
            onChange={(event) => setVisitFilter(event.target.value)}
            value={visitFilter}
          >
            <option value="all">All visit types</option>
            <option value="in-person">In-person</option>
            <option value="video">Video</option>
          </select>
        </label>
      </div>

      {cancelError && (
        <p className="form-error request-error" role="alert">
          {cancelError}
        </p>
      )}

      {isLoading ? (
        <p className="loading-message" role="status">
          Loading your appointments…
        </p>
      ) : loadError ? (
        <div className="empty-state">
          <h2>Unable to load appointments</h2>
          <p className="form-error" role="alert">
            {loadError}
          </p>
          <button
            className="button button-outline button-small"
            onClick={() => setReloadCount((count) => count + 1)}
            type="button"
          >
            Try again
          </button>
        </div>
      ) : visibleAppointments.length > 0 ? (
        <div className="appointment-grid">
          {visibleAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment._id || appointment.appointmentNo}
              {...appointment}
              onCancel={() => cancelAppointment(appointment._id)}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">
            +
          </span>
          <h2>
            {appointments.length === 0
              ? "No appointments yet"
              : "No appointments match these filters"}
          </h2>
          <p>
            {appointments.length === 0
              ? "Your booked appointments will appear here."
              : "Try changing a filter to see more appointments."}
          </p>
        </div>
      )}
      {cancellingId && <p className="muted-message">Cancelling appointment…</p>}
    </section>
  );
}

export default MyAppointmentsPage;
