import { useState } from "react";
import toast from "react-hot-toast";
import api, { showRating } from "../api";
import { roleLabel } from "../context/session";
import useResource from "../hooks/useResource";
import ListTable from "../components/ListTable";
import AccountForm from "../components/AccountForm";

export default function ManageUsers() {
  const [adding, setAdding] = useState(false);
  const [selected, setSelected] = useState(null);
  const [version, setVersion] = useState(0);
  const details = useResource(selected ? "/admin/users/" + selected : null);
  const user = details.data?.user;

  async function createUser(values) {
    await api.post("/admin/users", values);
    toast.success("User created");
    setAdding(false);
    setVersion((v) => v + 1);
  }

  const columns = [
    { key: "id", title: "ID" },
    { key: "name", title: "Name" },
    { key: "email", title: "Email" },
    { key: "address", title: "Address" },
    { key: "role", title: "Role", render: (row) => roleLabel[row.role] },
    {
      key: "details",
      title: "Details",
      render: (row) => (
        <button className="secondary" onClick={() => setSelected(row.id)}>
          View details
        </button>
      ),
    },
  ];

  return (
    <>
      <div className="heading">
        <h1>Users</h1>
        <button aria-expanded={adding} onClick={() => setAdding(!adding)}>
          {adding ? "Cancel" : "Add user"}
        </button>
      </div>
      {adding && (
        <section className="panel">
          <h2>New user</h2>
          <AccountForm mode="admin" onSave={createUser} buttonText="Create user" />
        </section>
      )}
      {selected && (
        <section className="panel" aria-label="User details">
          <div className="heading">
            <h2>User details</h2>
            <button className="secondary" onClick={() => setSelected(null)}>
              Close details
            </button>
          </div>
          {details.loading && <p role="status">Loading details…</p>}
          {details.error && <p role="alert">{details.error}</p>}
          {user && (
            <dl className="details">
              <dt>Name</dt>
              <dd>{user.name}</dd>
              <dt>Email</dt>
              <dd>{user.email}</dd>
              <dt>Address</dt>
              <dd>{user.address}</dd>
              <dt>Role</dt>
              <dd>{roleLabel[user.role]}</dd>
              {user.role === "OWNER" && (
                <>
                  <dt>Store</dt>
                  <dd>{user.store?.name || "No assigned store"}</dd>
                  <dt>Store average</dt>
                  <dd>{showRating(user.averageRating)}</dd>
                </>
              )}
            </dl>
          )}
        </section>
      )}
      <ListTable
        key={version}
        endpoint="/admin/users"
        caption="Registered users"
        filters={["name", "email", "address", "role"]}
        columns={columns}
      />
    </>
  );
}
