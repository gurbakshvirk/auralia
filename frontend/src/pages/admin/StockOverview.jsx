
import React, { useEffect, useState } from "react";
import axios from "axios";
import "./StockOverview.css";

const StockOverview = () => {

  const [threshold, setThreshold] = useState(5);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    const loadData = async () => {
      try {
        const stockRes = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/stock`
        );

        setThreshold(stockRes.data.threshold || 5);
        setLowStockCount(
          stockRes.data.lowStockCount ||
          stockRes.data.lowStock ||
          0
        );

        const prodRes = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/products?limit=9999`
        );

        setProducts(prodRes.data?.products || []);
        console.log(products);

      }
      catch (err) {
        console.error("Stock page error:", err);
      }
      finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) return <p className="loading">Loading...</p>;

  const totalProducts = products.length;

  return (
    <div className="stock-page">
      <h2 className="page-title">Stock Overview</h2>

      <div className="stock-stats">

        <div className="stat-card">
          <h4>Total Products</h4>
          <p>{totalProducts}</p>
        </div>

        <div className="stat-card warning">
          <h4>Low Stock (≤ {threshold})</h4>
          <p>{lowStockCount}</p>
        </div>

      </div>

      <div className="table-card">
        <h3>Product Stock List</h3>

        <table className="stock-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Stock</th>
              <th>Price</th>
              <th>Category</th>
            </tr>
          </thead>

          <tbody>
            {products.map(p => (
              <tr key={p._id}>
                <td>{p.name}</td>


                <td>
                  <td> <strong>{p.stock} </strong>
                    {((p.stock) <= threshold) ? " ⚠️Low" : "✅Ok"}</td>
                </td>







                <td>₹{p.price}</td>
                <td>{p.category?.name || "—"}</td>
              </tr>
            ))}
          </tbody>

        </table>
      </div>
    </div>
  );
};

export default StockOverview;
