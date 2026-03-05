import React, { useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import { FaEye } from "react-icons/fa";


import "./AdminSidebar.css";

import {
  FaUserShield,
  FaUsers,
  FaCog,
  FaHome,
  FaBox,
  FaSignOutAlt,
  FaImage,
  FaShoppingCart,
  FaTags,
  FaStar,
  FaAdversal,
  FaTimes, 
} from "react-icons/fa";

const AdminSidebar = ({ setActivePage, open, closeSidebar }) => {
  const { user, logout } = useContext(AuthContext);
  const role = user?.role;

  const menu = [{ label: "Dashboard", icon: <FaHome />, key: "dashboard" }];

  if (role === "superadmin") {
    menu.push(
      { label: "Users", icon: <FaUsers />, key: "users" },
      { label: "Manage Categories", icon: <FaTags />, key: "categories" },
      { label: "Manage Products", icon: <FaBox />, key: "products" },
      { label: "Orders", icon: <FaShoppingCart />, key: "orders" },
      { label: "Reviews", icon: <FaStar />, key: "reviews" },
      { label: "Slides & Banners", icon: <FaImage />, key: "slides" },
      { label: "Slides", icon: <FaAdversal />, key: "promoslider" },
      { label: "Visitor Analytics", icon: <FaEye />, key: "visitors" }

    );
  }

  if (role === "manager") {
    menu.push(
      { label: "Users", icon: <FaUsers />, key: "users" },
      { label: "Manage Categories", icon: <FaTags />, key: "categories" },
      { label: "Manage Products", icon: <FaBox />, key: "products" },
      { label: "Orders", icon: <FaShoppingCart />, key: "orders" },
      { label: "Reviews", icon: <FaStar />, key: "reviews" }
    );
  }

  menu.push({ label: "Settings", icon: <FaCog />, key: "settings" });

  return (
    <div className={`admin-sidebar ${open ? "open" : ""}`}>
      <div className="close-btn" onClick={closeSidebar}>
        <FaTimes />
      </div>

      <h3 className="admin-title">
        <FaUserShield /> {user?.name || "Admin"}
      </h3>

      {menu.map((item, i) => (
        <button
          key={i}
          className="admin-link"
          onClick={() => setActivePage(item.key)}
        >
          {item.icon} <span>{item.label}</span>
        </button>
      ))}

      <button className="admin-link logout-btn" onClick={logout}>
        <FaSignOutAlt /> <span>Logout</span>
      </button>
    </div>
  );
};

export default AdminSidebar;
