
import React, { useState, useContext, useEffect } from "react";
import axios from "axios";

import AdminSidebar from "../../components/admin/AdminSidebar";
import UsersTable from "../../components/admin/UsersTable";
import DashboardNavbar from "../../components/admin/DashboardNavbar";
import Settings from "../../components/admin/Settings";

import { AuthContext } from "../../context/AuthContext";

import Categories from "../admin/Categories";
import Products from "../admin/Products";
import OrdersOverview from "../admin/OrdersOverview";
import StockOverview from "../admin/StockOverview";
import Reviews from "../admin/Reviews";

import DashboardCharts from "../../components/admin/DashboardCharts";
import DashboardStats from "../../components/admin/DashboardStats";
import LowStockAlert from "../../components/admin/LowStockAlert";
import ReturningVisitors from "../../components/admin/ReturningVisitors";


import "./ManagerDashboard.css";

const ManagerDashboard = () => {
  const [activePage, setActivePage] = useState("dashboard");
  const [stats, setStats] = useState({});
  const { user } = useContext(AuthContext);

  const [newReviews, setNewReviews] = useState(0);
  const [lowStock, setLowStock] = useState(0);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false); // mobile toggle

  useEffect(() => {
    const fetchNewReviews = async () => {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/reviews/new/count`
        );
        setNewReviews(res.data.newReviews);
      } catch (err) {
        console.log("Review count error", err);
      }
    };
    fetchNewReviews();
  }, []);

  useEffect(() => {
    const loadStock = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/stock`);
        setLowStock(res.data.lowStockCount);
        setLowStockItems(res.data.lowStockItems);
      } catch (err) {
        console.log("Stock fetch error:", err);
      }
    };
    loadStock();
  }, []);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/dashboard/stats`
        );
        setStats(res.data);
      } catch (err) {
        console.error("Dashboard stats fetch error:", err);
      }
    };
    fetchStats();
  }, []);

  return (
    <>
      <DashboardNavbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

      <AdminSidebar
        userRole={user?.role}
        setActivePage={setActivePage}
        open={sidebarOpen}
        closeSidebar={() => setSidebarOpen(false)}
      />

      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      <div className="dashboard-content">
        {activePage === "dashboard" && (
          <>
            <h1 className="dashboard-title">Manager/Admin Dashboard</h1>

            <LowStockAlert lowStockItems={lowStockItems} />

            <DashboardStats
              pendingOrders={stats.pendingOrders}
              completedOrders={stats.completedOrders}
              totalRevenue={stats.totalRevenue}
              visitorsToday={stats.visitorsToday}
              lowStock={lowStock}
              activeUsers={stats.activeUsers}
              returningVisitors={stats.returningVisitors}

              newReviews={newReviews}
              onPendingOrdersClick={() => setActivePage("orders")}
              onCompletedOrdersClick={() => setActivePage("orders")}
              onRevenueClick={() => setActivePage("orders")}
              onLowStockClick={() => setActivePage("stock")}
              onActiveUsersClick={() => setActivePage("users")}
              onNewReviewsClick={() => setActivePage("reviews")}
            />

            <DashboardCharts />
          </>
        )}

        {activePage === "users" && <UsersTable />}
        {activePage === "categories" && <Categories />}
        {activePage === "products" && <Products />}
        {activePage === "orders" && <OrdersOverview />}
        {activePage === "stock" && <StockOverview />}
        {activePage === "settings" && <Settings />}
        {activePage === "reviews" && <Reviews />}
        {activePage === "returningvisitors" && <ReturningVisitors />}
        

      </div>
    </>
  );
};

export default ManagerDashboard;
