import { useEffect, useState } from "react";
import axios from "axios";
import "./ReturningVisitors.css"; 

export default function ReturningVisitors() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${process.env.REACT_APP_API_URL}/api/analytics/visitors/returning/list`)
      .then(res => setData(res.data || []))
      .catch(err => console.log(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="rv-loading-text">Loading...</p>;

  return (
    <div className="rv-container">
      <h2 className="rv-page-title">Returning Visitors</h2>

      {data.length === 0 && <p className="rv-no-data">No returning visitors yet</p>}

      {data.length > 0 && (
        <div className="rv-table-wrapper">
          <table className="rv-analytics-table">
            <thead>
              <tr>
                <th>IP</th>
                <th>Country</th>
                <th>City</th>
                <th>Total Visits</th>
                <th>First Visit</th>
                <th>Last Visit</th>
              </tr>
            </thead>

            <tbody>
              {data.map(v => (
                <tr key={v._id}>
                  <td>{v._id}</td>
                  <td>{v.country || "-"}</td>
                  <td>{v.city || "-"}</td>
                  <td>{v.visits}</td>
                  <td>{new Date(v.firstVisit).toLocaleString()}</td>
                  <td>{new Date(v.lastVisit).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
