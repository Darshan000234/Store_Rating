import { useState } from "react";
import { Link } from "react-router-dom";
import useResource from "../hooks/useResource";

export default function AdminDashboard() {
  const [retry, setRetry] = useState(0);
  const { data, loading, error } = useResource("/admin/dashboard", retry);

  return (
    <>
      <h1>Admin dashboard</h1>
      {loading && <p role="status">Loading totals…</p>}
      {error && (
        <p role="alert">
          {error} <button onClick={() => setRetry(retry + 1)}>Retry</button>
        </p>
      )}
      {data && (
        <dl className="totals">
          <div>
            <dt>Total users</dt>
            <dd>{data.totalUsers}</dd>
          </div>
          <div>
            <dt>Total stores</dt>
            <dd>{data.totalStores}</dd>
          </div>
          <div>
            <dt>Submitted ratings</dt>
            <dd>{data.totalRatings}</dd>
          </div>
        </dl>
      )}
      <p className="links">
        <Link to="/admin/users">Manage users</Link>
        <Link to="/admin/stores">Manage stores</Link>
      </p>
    </>
  );
}
