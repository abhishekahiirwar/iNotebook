import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_HOST = process.env.REACT_APP_API_URL || "http://localhost:5000";

const Signup = (props) => {
  const [credentials, setCredentials] = useState({
    name: "",
    email: "",
    password: "",
    cpassword: "",
  });
  const [loading, setLoading] = useState(false);
  const history = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (credentials.password !== credentials.cpassword) {
      props.showAlert("Passwords do not match", "danger");
      return;
    }
    setLoading(true);
    try {
      const { name, email, password } = credentials;
      const response = await fetch(`${API_HOST}/api/auth/createuser`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const json = await response.json();
      if (json.success) {
        localStorage.setItem("token", json.authtoken);
        props.showAlert("Account created successfully!", "success");
        history("/");
      } else {
        props.showAlert(json.error || "Registration failed", "danger");
      }
    } catch {
      props.showAlert("Unable to reach server", "danger");
    } finally {
      setLoading(false);
    }
  };

  const onChange = (e) => setCredentials({ ...credentials, [e.target.name]: e.target.value });

  return (
    <div className="auth-card">
      <h4 className="fw-bold mb-1">Create your workspace</h4>
      <p className="text-muted small mb-4">Start organizing and querying notes with AI</p>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label htmlFor="name" className="form-label small fw-semibold">Full Name</label>
          <input
            type="text"
            className="form-control form-control-modern"
            id="name"
            name="name"
            minLength={3}
            onChange={onChange}
            required
          />
        </div>
        <div className="mb-3">
          <label htmlFor="email" className="form-label small fw-semibold">Email address</label>
          <input
            type="email"
            className="form-control form-control-modern"
            id="email"
            name="email"
            onChange={onChange}
            required
          />
        </div>
        <div className="mb-3">
          <label htmlFor="password" className="form-label small fw-semibold">Password (min 6 chars)</label>
          <input
            type="password"
            className="form-control form-control-modern"
            id="password"
            name="password"
            minLength={6}
            onChange={onChange}
            required
          />
        </div>
        <div className="mb-4">
          <label htmlFor="cpassword" className="form-label small fw-semibold">Confirm Password</label>
          <input
            type="password"
            className="form-control form-control-modern"
            id="cpassword"
            name="cpassword"
            minLength={6}
            onChange={onChange}
            required
          />
        </div>
        <button type="submit" className="btn btn-indigo w-100 py-2" disabled={loading}>
          {loading ? "Creating Account..." : "Create Account"}
        </button>
      </form>
      <p className="text-center text-muted small mt-3 mb-0">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </div>
  );
};

export default Signup;