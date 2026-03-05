import { useEffect, useState } from "react";
import axios from "axios";
import "./VisitorsAnalytics.css"; 

export default function VisitorsAnalytics() {
  const [data, setData] = useState({
    totalVisits: 0,
    uniqueVisitors: 0,
    countries: [],
    recent: []
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${process.env.REACT_APP_API_URL}/api/analytics/visitors/list/today`)
      .then(res => setData(res.data ?? {}))
      .catch(err => console.log(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="va-loading-text">Loading...</p>;

  return (
    <div className="va-container">
      <h2 className="va-page-title">Visitor Analytics (Today)</h2>

      <div className="va-stats-grid">
        <div className="va-stats-card">
          <h3>Total Visits</h3>
          <h2>{data?.totalVisits ?? 0}</h2>
        </div>

        <div className="va-stats-card">
          <h3>Unique Visitors</h3>
          <h2>{data?.uniqueVisitors ?? 0}</h2>
        </div>
      </div>

      <h3 className="va-section-title">Top Countries</h3>
      {data?.countries?.length ? (
        <ul className="va-countries-list">
          {data.countries.map(c => (
            <li key={c._id || "unknown"}>
              <span className="va-country-name">{c._id || "Unknown"}</span>
              <span className="va-country-count">{c.count}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="va-no-data">No data</p>
      )}

      <h3 className="va-section-title">Recent Visitors</h3>
      {data?.recent?.length ? (
        <div className="va-table-wrapper">
          <table className="va-analytics-table">
            <thead>
              <tr>
                <th>IP</th>
                <th>Country</th>
                <th>Region</th>
                <th>City</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {data.recent.map(v => (
                <tr key={v._id}>
                  <td>{v.ip}</td>
                  <td>{v.country || "-"}</td>
                  <td>{v.region || "-"}</td>
                  <td>{v.city || "-"}</td>
                  <td>{v.createdAt ? new Date(v.createdAt).toLocaleTimeString() : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="va-no-data">No visitors yet today </p>
      )}
    </div>
  );
}

