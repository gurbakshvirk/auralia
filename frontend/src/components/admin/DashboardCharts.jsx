import React, { useEffect, useState } from "react";
import ReactApexChart from "react-apexcharts";
import axios from "axios";
import "./DashboardCharts.css";

const DashboardCharts = () => {

  const [pieLabels, setPieLabels] = useState([]);
  const [pieSeries, setPieSeries] = useState([]);

  const [barCategories, setBarCategories] = useState([]);
  const [barSeries, setBarSeries] = useState([
    { name: "Orders", data: [] }
  ]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategoryDistribution();
    fetchMonthlyOrders();
  }, []);

  const fetchCategoryDistribution = async () => {
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/admin/stats/category-distribution`
      );

      setPieLabels(res.data.map(item => item.name || "Unknown"));
      setPieSeries(res.data.map(item => item.count));

    } catch (err) {
      console.error("Category chart error", err);
    }
  };

  const fetchMonthlyOrders = async () => {
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/admin/stats/monthly-orders`
      );

      const months = [
        "Jan","Feb","Mar","Apr","May",
        "Jun","Jul","Aug","Sep","Oct","Nov","Dec"
      ];

      setBarCategories(res.data.map(x => months[x._id - 1]));
      setBarSeries([
        { name: "Orders", data: res.data.map(x => x.totalOrders) }
      ]);

    } catch (err) {
      console.error("Orders chart error", err);
    } finally {
      setLoading(false);
    }
  };

  const pieOptions = {
    labels: pieLabels,
    legend: { position: "bottom" }
  };

  const barOptions = {
    chart: { id: "orders-bar" },
    xaxis: { categories: barCategories },
    grid: { padding: { right: 0, left: 0 } },
  };

  if (loading)
    return <p style={{ color: "white" }}>Loading charts...</p>;

  return (
    <div className="dashboard-wrapper">
      <div className="dashboard-grid">

        <div className="chart-card">
          <h3>Category Distribution</h3>
          <ReactApexChart
            options={pieOptions}
            series={pieSeries}
            type="pie"
            height={300}
            width="100%"
          />
        </div>

        <div className="chart-card">
          <h3>Monthly Orders</h3>
          <ReactApexChart
            options={barOptions}
            series={barSeries}
            type="bar"
            height={300}
            width="100%"
          />
        </div>

      </div>
    </div>
  );
};

export default DashboardCharts;
