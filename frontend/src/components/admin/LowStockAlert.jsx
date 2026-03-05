import React from "react";
import "./LowStockAlert.css";

const LowStockAlert = ({ lowStockItems }) => {

  if (!lowStockItems || lowStockItems.length === 0) return null;

  return (
    <div className="low-stock-alert">
      <p>⚠️ {lowStockItems.length} products are low on stock!</p>
    </div>
  );
};

export default LowStockAlert;
