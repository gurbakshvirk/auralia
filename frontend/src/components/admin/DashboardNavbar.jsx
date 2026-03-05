import React from "react";
import { Link } from "react-router-dom";
import "./DashboardNavbar.css";

const DashboardNavbar = ({ toggleSidebar }) => {
  return (
    <div className="dashboard-navbar">
      <div className="nav-left">
        <button className="hamburger" onClick={toggleSidebar}>
          ☰
        </button>
        <h3>Admin Panel</h3>
      </div>

      <div className="nav-right">
        <Link to="/">Go to Website</Link>

        <button
          onClick={() => {
            localStorage.clear();
            window.location = "/login";
          }}
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default DashboardNavbar;
