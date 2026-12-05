import { useState } from "react";
import { ShieldCheck, User, Mail, Lock } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const updateField = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (form.password.length < 12) {
      setError("Password must contain at least 12 characters.");
      return;
    }

    setSubmitting(true);

    try {
      await register(
        form.full_name,
        form.email,
        form.password
      );

      setMessage("Account created successfully.");

      setTimeout(() => {
        navigate("/login");
      }, 1200);

    } catch (error) {
      setError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">

      <form className="auth-card" onSubmit={handleSubmit}>

        <ShieldCheck size={38} />

        <h1>Create Account</h1>

        <p>Register for CyberGuard.</p>

        {error && (
          <div className="auth-error">
            {error}
          </div>
        )}

        {message && (
          <div className="auth-success">
            {message}
          </div>
        )}

        <label>Full Name</label>

        <div className="auth-input">
          <User size={18} />

          <input
            name="full_name"
            placeholder="Full name"
            value={form.full_name}
            onChange={updateField}
            required
          />
        </div>

        <label>Email Address</label>

        <div className="auth-input">
          <Mail size={18} />

          <input
            name="email"
            type="email"
            placeholder="Email address"
            value={form.email}
            onChange={updateField}
            required
          />
        </div>

        <label>Password</label>

        <div className="auth-input">
          <Lock size={18} />

          <input
            name="password"
            type="password"
            placeholder="Create password"
            value={form.password}
            onChange={updateField}
            minLength={12}
            required
          />
        </div>

        <button
          className="auth-submit"
          type="submit"
          disabled={submitting}
        >
          {submitting ? "Creating account..." : "Create Account"}
        </button>

        <p>
          Already registered?{" "}
          <Link to="/login">Sign In</Link>
        </p>

      </form>

    </div>
  );
};

export default Register;