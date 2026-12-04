import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_HOST = process.env.REACT_APP_API_URL || "http://localhost:5000";

const Login = (props) => {
  const [credentials, setCredentials] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const history = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch(`${API_HOST}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });
      const json = await response.json();
      if (json.success) {
        localStorage.setItem("token", json.authtoken);
        props.showAlert("Welcome back!", "success");
        history("/");
      } else {
        props.showAlert(json.error || "Invalid email or password", "danger");
      }
    } catch {
      props.showAlert("Unable to reach server", "danger");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setDemoLoading(true);
    try {
      const response = await fetch(`${API_HOST}/api/auth/demo-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const json = await response.json();
      if (json.success) {
        localStorage.setItem("token", json.authtoken);
        localStorage.setItem("isDemo", "true");
        props.showAlert("Signed into Recruiter Demo Workspace!", "success");
        history("/");
      } else {
        props.showAlert(json.error || "Demo login unavailable", "danger");
      }
    } catch {
      props.showAlert("Unable to reach server", "danger");
    } finally {
      setDemoLoading(false);
    }
  };

  const onChange = (e) =>
    setCredentials({ ...credentials, [e.target.name]: e.target.value });

  return (
    <div className="auth-card">
      <h4 className="fw-bold mb-1">Welcome back</h4>
      <p className="text-muted small mb-4">
        Sign in to access your AI-powered notes
      </p>

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label htmlFor="email" className="form-label small fw-semibold">
            Email address
          </label>
          <input
            type="email"
            className="form-control form-control-modern"
            id="email"
            name="email"
            value={credentials.email}
            onChange={onChange}
            required
          />
        </div>
        <div className="mb-4">
          <label htmlFor="password" className="form-label small fw-semibold">
            Password
          </label>
          <input
            type="password"
            className="form-control form-control-modern"
            id="password"
            name="password"
            value={credentials.password}
            onChange={onChange}
            required
          />
        </div>
        <button
          type="submit"
          className="btn btn-indigo w-100 py-2"
          disabled={loading || demoLoading}
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <div className="d-flex align-items-center my-3">
        <hr className="flex-grow-1" />
        <span className="px-2 text-muted small">OR</span>
        <hr className="flex-grow-1" />
      </div>

      <button
        type="button"
        onClick={handleDemoLogin}
        className="btn btn-ai-subtle w-100 py-2"
        disabled={loading || demoLoading}
      >
        {demoLoading
          ? "Preparing Demo Workspace..."
          : "✨ Try Instant Demo (No Signup)"}
      </button>

      <p className="text-center text-muted small mt-3 mb-0">
        Don&apos;t have an account? <Link to="/signup">Create one</Link>
      </p>
    </div>
  );
};

export default Login;
