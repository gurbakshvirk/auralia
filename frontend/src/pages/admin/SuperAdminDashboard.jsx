
import React, { useState, useContext, useEffect } from "react";
import axios from "axios";

import AdminSidebar from "../../components/admin/AdminSidebar";
import VisitorsAnalytics from "../../components/admin/VisitorsAnalytics";

import UsersTable from "../../components/admin/UsersTable";
import DashboardNavbar from "../../components/admin/DashboardNavbar";
import { AuthContext } from "../../context/AuthContext";

import Categories from "./Categories";
import Products from "./Products";
import DashboardCharts from "../../components/admin/DashboardCharts";
import DashboardStats from "../../components/admin/DashboardStats";
import Settings from "../../components/admin/Settings";
import OrdersOverview from "./OrdersOverview";
import StockOverview from "./StockOverview";
import LowStockAlert from "../../components/admin/LowStockAlert";
import Reviews from "./Reviews";
import ReturningVisitors from "../../components/admin/ReturningVisitors";
import AdminSlides from "./AdminSlides";
import AdminPromoSlider from "./promoSliderService";


import "./SuperAdminDashboard.css"; 

const SuperAdminDashboard = () => {

  const [activePage, setActivePage] = useState("dashboard");
  const [stats, setStats] = useState({});
  const { user } = useContext(AuthContext);

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [newReviews, setNewReviews] = useState(0);
  const [lowStock, setLowStock] = useState(0);
  const [lowStockItems, setLowStockItems] = useState([]);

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
        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/stock`
        );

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
        setActivePage={(page) => {
          setActivePage(page);
          setSidebarOpen(false); 
        }}
        open={sidebarOpen}
      />

      <div className="superadmin-content">

        {activePage === "dashboard" && (
          <>
            <h1 style={{ color: "white" }}>Super Admin Dashboard</h1>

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
              onreturningVisitorsClick={() => setActivePage("returningvisitors")}


              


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
        {activePage === "slides" && <AdminSlides />}
        {activePage === "promoslider" && <AdminPromoSlider />}
        {activePage === "visitors" && <VisitorsAnalytics />}
        {activePage === "returningvisitors" && <ReturningVisitors />}


      </div>
    </>
  );
};

export default SuperAdminDashboard;
