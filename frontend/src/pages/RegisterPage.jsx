import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/api";

function RegisterPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const name = form.name.trim();
    const email = form.email.trim();

    if (!name || !email || !form.phone || !form.password) {
      setError("Complete all fields to create your account.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }
    if (!/^\d{10}$/.test(form.phone)) {
      setError("Enter a phone number with exactly 10 digits.");
      return;
    }
    if (form.password.length < 8) {
      setError("Your password must be at least 8 characters.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      const response = await api.post("/auth/register", {
        name,
        email,
        password: form.password,
        phone: form.phone,
      });

      navigate("/login", {
        replace: true,
        state: {
          message: response.message || "Registration successful. Please log in.",
        },
      });
    } catch (requestError) {
      setError(
        requestError.message || "Unable to register. Please try again.",
      );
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
      <p className="eyebrow">Get started</p>
      <h1>Create your account</h1>
      <p className="auth-intro">A simpler way to plan your clinic visits.</p>

      <form className="form-stack" onSubmit={handleSubmit}>
        <label>
          Full name
          <input
            autoComplete="name"
            name="name"
            onChange={handleChange}
            placeholder="Your name"
            value={form.name}
          />
        </label>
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
          Phone number
          <input
            autoComplete="tel"
            inputMode="numeric"
            maxLength={10}
            name="phone"
            onChange={handleChange}
            placeholder="10-digit phone number"
            value={form.phone}
          />
        </label>
        <label>
          Password
          <input
            autoComplete="new-password"
            minLength={8}
            name="password"
            onChange={handleChange}
            placeholder="At least 8 characters"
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
          {isSubmitting ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </section>
  );
}

export default RegisterPage;
