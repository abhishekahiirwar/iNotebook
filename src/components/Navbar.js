import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "light"
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const token = localStorage.getItem("token");
  const isDemo = localStorage.getItem("isDemo") === "true";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("isDemo");
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark navbar-modern sticky-top py-2">
      <div className="container">
        <Link
          className="navbar-brand fw-bold d-flex align-items-center gap-2"
          to="/"
        >
          <span
            className="badge rounded-3 px-2 py-1"
            style={{ backgroundColor: "#4f46e5", fontSize: "0.9rem" }}
          >
            AI
          </span>
          <span>iNotebook</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarSupportedContent"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarSupportedContent">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <Link
                className={`nav-link ${location.pathname === "/" ? "active fw-semibold" : ""}`}
                to="/"
              >
                Workspace
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className={`nav-link ${location.pathname === "/about" ? "active fw-semibold" : ""}`}
                to="/about"
              >
                Architecture
              </Link>
            </li>
          </ul>

          <div className="d-flex align-items-center gap-2">
            {token && isDemo && (
              <span className="badge rounded-pill bg-warning text-dark px-3 py-2 fw-semibold">
                Demo Mode
              </span>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              className="btn btn-outline-light btn-sm"
            >
              {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
            </button>

            {!token ? (
              <>
                <Link className="btn btn-outline-light btn-sm" to="/login">
                  Log in
                </Link>
                <Link className="btn btn-primary btn-sm" to="/signup">
                  Get Started
                </Link>
              </>
            ) : (
              <button
                type="button"
                onClick={handleLogout}
                className={`btn btn-sm ${isDemo ? "btn-outline-warning" : "btn-outline-light"}`}
              >
                {isDemo ? "Exit Demo" : "Logout"}
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;