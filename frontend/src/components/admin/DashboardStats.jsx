import React from "react";
import {
  FaShoppingCart,
  FaCheckCircle,
  FaRupeeSign,
  FaExclamationTriangle,
  FaUsers,
  FaCommentDots,
   FaEye    
} from "react-icons/fa";

import "./DashboardStats.css";

const DashboardStats = ({
  pendingOrders = 0,
  completedOrders = 0,
  totalRevenue = 0,
  visitorsToday = 0,
  lowStock = 0,
  activeUsers = 0,
  newReviews = 0,
  returningVisitors = 0,
  onActiveUsersClick,
  onPendingOrdersClick,
  onCompletedOrdersClick,
  onRevenueClick,
  onLowStockClick,
  onNewReviewsClick,
  onreturningVisitorsClick,
}) => {
  const stats = [
    {
      title: "Pending Orders",
      value: pendingOrders,
      icon: <FaShoppingCart size={30} color="#ff9800" />,
      onClick: onPendingOrdersClick,
    },
    {
      title: "Completed Orders",
      value: completedOrders,
      icon: <FaCheckCircle size={30} color="#4caf50" />,
      onClick: onCompletedOrdersClick,
    },
    {
      title: "Total Revenue",
      value: `₹${totalRevenue}`,
      icon: <FaRupeeSign size={30} color="#2196f3" />,
      onClick: onRevenueClick,
    },
    {
      title: "Visitors Today",
      value: visitorsToday,
      icon: <FaEye size={30} color="#673ab7" />,
      onClick: null, 
        className: "visitors-card"

    },
    {
      title: "Low Stock Alerts",
      value: lowStock,
      icon: <FaExclamationTriangle size={30} color="#f44336" />,
      onClick: onLowStockClick,
    },
    {
      title: "Active Users/Admins",
      value: activeUsers,
      icon: <FaUsers size={30} color="#3f51b5" />,
      onClick: onActiveUsersClick,
    },
    {
      title: "New Reviews",
      value: newReviews,
      icon: <FaCommentDots size={30} color="#ff4081" />,
      onClick: onNewReviewsClick,
      alert: newReviews > 0
    },
    {
  title: "Returning Visitors",
  value: returningVisitors,
  
  icon: <FaEye size={30} color="#9c27b0" />,
   onClick: onreturningVisitorsClick,
},
  ];

  return (
    <div className="stats-grid">
      {stats.map((item, index) => (
        <div
          key={index}
          className={`stats-card ${item.onClick ? "clickable" : ""}  ${item.alert ? "alert-blink" : ""}  ${item.className || ""}`}
          onClick={item.onClick}
        >
           {item.alert && <span className="badge-alert">NEW</span>}
          <div>{item.icon}</div>
          <div>
            <h3 className="stats-title">{item.title}</h3>
            <h2 className="stats-value">{item.value}</h2>
          </div>
        </div>
      ))}
    </div>
  );
};

export default DashboardStats;
