import { useState } from "react";
import { showRating } from "../api";
import ListTable from "../components/ListTable";
import RatingInput from "../components/RatingInput";

export default function Stores() {
  const [version, setVersion] = useState(0);
  const columns = [
    { key: "name", title: "Name" },
    { key: "address", title: "Address" },
    {
      key: "averageRating",
      title: "Overall rating",
      render: (row) => showRating(row.averageRating),
    },
    { key: "myRating", title: "My rating", render: (row) => row.myRating ?? "Not rated" },
    {
      key: "edit",
      title: "Rate store",
      render: (row) => (
        <RatingInput
          key={row.myRating ?? "new"}
          store={row}
          onSaved={() => setVersion((v) => v + 1)}
        />
      ),
    },
  ];
  return (
    <>
      <h1>Stores</h1>
      <ListTable
        endpoint="/stores"
        caption="Store directory"
        filters={["name", "address"]}
        columns={columns}
        version={version}
      />
    </>
  );
}
