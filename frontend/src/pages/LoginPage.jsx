import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "../api/api";
import { useAuth } from "../context/auth";

function LoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const notice = location.state?.message || "";

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const email = form.email.trim();
    if (!email || !form.password) {
      setError("Enter your email and password to continue.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      const response = await api.post("/auth/login", {
        email,
        password: form.password,
      });

      if (!response.token || !response.user) {
        throw new Error("The server returned an incomplete login response.");
      }

      login(response.user, response.token);
      navigate("/book", { replace: true });
    } catch (requestError) {
      setError(requestError.message || "Unable to log in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="auth-card">
      <Link className="brand auth-brand" to="/login">
        <span className="brand-mark" aria-hidden="true">
          +
        </span>
        <span>
          MediSlot
          <small>CLINIC CARE</small>
        </span>
      </Link>
      <p className="eyebrow">Welcome back</p>
      <h1>Log in to your account</h1>
      <p className="auth-intro">Manage your clinic visits in one place.</p>

      {notice && (
        <p className="form-success" role="status">
          {notice}
        </p>
      )}
      <form className="form-stack" onSubmit={handleSubmit}>
        <label>
          Email address
          <input
            autoComplete="email"
            name="email"
            onChange={handleChange}
            placeholder="you@example.com"
            type="email"
            value={form.email}
          />
        </label>
        <label>
          Password
          <input
            autoComplete="current-password"
            name="password"
            onChange={handleChange}
            placeholder="Enter your password"
            type="password"
            value={form.password}
          />
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button
          className="button button-primary button-wide"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? "Logging in…" : "Log in"}
        </button>
      </form>

      <p className="auth-switch">
        New to MediSlot? <Link to="/register">Create an account</Link>
      </p>
    </section>
  );
}

export default LoginPage;
