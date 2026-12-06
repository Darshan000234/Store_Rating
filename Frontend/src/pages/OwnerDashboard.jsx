import { useState } from "react";
import { showRating } from "../api";
import useResource from "../hooks/useResource";
import ListTable from "../components/ListTable";

const columns = [
  { key: "name", title: "Name" },
  { key: "email", title: "Email" },
  { key: "rating", title: "Rating" },
  {
    key: "updatedAt",
    title: "Last updated",
    render: (row) => new Date(row.updatedAt).toLocaleDateString(),
  },
];

export default function OwnerDashboard() {
  const [retry, setRetry] = useState(0);
  const { data, error, loading } = useResource("/owner/dashboard", retry);
  return (
    <>
      <h1>Owner dashboard</h1>
      {loading && <p role="status">Loading your store…</p>}
      {error && (
        <p role="alert">
          {error} <button onClick={() => setRetry(retry + 1)}>Retry</button>
        </p>
      )}
      {data &&
        (data.store ? (
          <>
            <h2>{data.store.name}</h2>
            <dl className="totals">
              <div>
                <dt>Average rating</dt>
                <dd>{showRating(data.averageRating)}</dd>
              </div>
              <div>
                <dt>Submitted ratings</dt>
                <dd>{data.ratingCount}</dd>
              </div>
            </dl>
            <ListTable
              endpoint="/owner/ratings"
              caption="Users who rated this store"
              filters={["name", "email"]}
              columns={columns}
            />
          </>
        ) : (
          <p>No store has been assigned to your account.</p>
        ))}
    </>
  );
}
