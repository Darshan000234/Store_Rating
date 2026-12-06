import { useState } from "react";
import toast from "react-hot-toast";
import api, { showRating } from "../api";
import ListTable from "../components/ListTable";
import AccountForm from "../components/AccountForm";

const columns = [
  { key: "name", title: "Name" },
  { key: "email", title: "Email" },
  { key: "address", title: "Address" },
  { key: "averageRating", title: "Average rating", render: (row) => showRating(row.averageRating) },
];

export default function ManageStores() {
  const [adding, setAdding] = useState(false);
  const [version, setVersion] = useState(0);

  async function createStore(values) {
    await api.post("/admin/stores", values);
    toast.success("Store created");
    setAdding(false);
    setVersion((v) => v + 1);
  }

  return (
    <>
      <div className="heading">
        <h1>Stores</h1>
        <button aria-expanded={adding} onClick={() => setAdding(!adding)}>
          {adding ? "Cancel" : "Add store"}
        </button>
      </div>
      {adding && (
        <section className="panel">
          <h2>New store</h2>
          <AccountForm mode="store" onSave={createStore} buttonText="Create store" />
        </section>
      )}
      <ListTable
        key={version}
        endpoint="/admin/stores"
        caption="Registered stores"
        filters={["name", "email", "address"]}
        columns={columns}
      />
    </>
  );
}
