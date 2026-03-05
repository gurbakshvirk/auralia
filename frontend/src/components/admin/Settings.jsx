import React, { useEffect, useState } from "react";
import axios from "axios";
import { useToast } from "../../context/ToastContext.jsx";

export default function Settings() {
  const [lowStockThreshold, setLowStockThreshold] = useState("");
  useEffect(() => {
    axios.get(`${process.env.REACT_APP_API_URL}/api/settings`)
      .then(res => setLowStockThreshold(res.data.lowStockThreshold))
      .catch(() => alert("Failed to load settings"));
  }, []);
    const { addToast } = useToast();

  const handleSave = async () => {
    await axios.put(`${process.env.REACT_APP_API_URL}/api/settings`, { lowStockThreshold: Number(lowStockThreshold) });
      addToast("Settings saved!", "success");
    
  };

  return (
    <div className="p-4">
      <h2 className="mb-3" style={{color: 'white'}}>Settings</h2>

      <label style={{color: 'white'}}>Low Stock Threshold</label>
      <input
        type="number"
        className="form-control mb-3"
        value={lowStockThreshold}
        onChange={(e) => setLowStockThreshold(e.target.value)}
      />

      <button className="btn btn-primary" onClick={handleSave}>
        Save
      </button>
    </div>
  );
}
