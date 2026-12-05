import { useState } from "react";
import { ShieldCheck, Lock, Mail } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      await login(email, password);

      const destination =
        location.state?.from?.pathname || "/";

      navigate(destination, { replace: true });

    } catch (error) {
      setError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>

        <div className="auth-logo">
          <ShieldCheck size={38} />
        </div>

        <h1>CyberGuard</h1>

        <p>Sign in to your security dashboard.</p>

        {error && (
          <div className="auth-error">
            {error}
          </div>
        )}

        <label>Email Address</label>

        <div className="auth-input">
          <Mail size={18} />

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <label>Password</label>

        <div className="auth-input">
          <Lock size={18} />

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          className="auth-submit"
          disabled={submitting}
        >
          {submitting ? "Signing in..." : "Sign In"}
        </button>

        <p>
          Don't have an account?{" "}
          <Link to="/register">Create Account</Link>
        </p>

      </form>
    </div>
  );
};

export default Login;