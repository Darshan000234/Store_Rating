import { useState } from "react";
import useResource from "../hooks/useResource";
import { roleLabel } from "../context/session";

const labels = { name: "Name", email: "Email", address: "Address", role: "Role" };
const sortable = ["name", "email", "address"];

export default function ListTable({ endpoint, filters, columns, caption, version = 0 }) {
  const [search, setSearch] = useState({});
  const [sortBy, setSortBy] = useState("name");
  const [order, setOrder] = useState("asc");
  const [history, setHistory] = useState([""]);
  const [retry, setRetry] = useState(0);

  const params = new URLSearchParams({ ...search, sortBy, order, limit: "10" });
  const cursor = history[history.length - 1];
  if (cursor) params.set("cursor", cursor);
  const page = useResource(endpoint + "?" + params.toString(), version + ":" + retry);

  function applyFilters(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setSearch(
      Object.fromEntries(
        Object.entries(fields)
          .map(([k, v]) => [k, v.trim()])
          .filter(([, v]) => v),
      ),
    );
    setHistory([""]);
  }

  function changeSort(field) {
    setOrder(field === sortBy && order === "asc" ? "desc" : "asc");
    setSortBy(field);
    setHistory([""]);
  }

  return (
    <section>
      <form
        className="filters"
        onSubmit={applyFilters}
        onReset={() => {
          setSearch({});
          setHistory([""]);
        }}
      >
        {filters.map((field) => (
          <label key={field}>
            {labels[field]}
            {field === "role" ? (
              <select aria-label="Role" name="role" defaultValue="">
                <option value="">All roles</option>
                {Object.entries(roleLabel).map(([value, label]) => (
                  <option value={value} key={value}>
                    {label}
                  </option>
                ))}
              </select>
            ) : (
              <input name={field} type="search" />
            )}
          </label>
        ))}
        <button>Search</button>
        <button type="reset" className="secondary">
          Clear
        </button>
      </form>
      <div className="table-wrap">
        <table>
          <caption>{caption}</caption>
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={
                    col.key === sortBy ? (order === "asc" ? "ascending" : "descending") : undefined
                  }
                >
                  {sortable.includes(col.key) ? (
                    <button className="sort" onClick={() => changeSort(col.key)}>
                      {col.title}
                      {col.key === sortBy && (order === "asc" ? " ↑" : " ↓")}
                    </button>
                  ) : (
                    col.title
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {page.data?.items.map((row) => (
              <tr key={row.id}>
                {columns.map((col) => (
                  <td key={col.key}>{col.render ? col.render(row) : row[col.key]}</td>
                ))}
              </tr>
            ))}
            {!page.data?.items.length && (
              <tr>
                <td colSpan={columns.length}>
                  {page.error ? (
                    <span role="alert">
                      {page.error} <button onClick={() => setRetry(retry + 1)}>Retry</button>
                    </span>
                  ) : (
                    <span role="status">{page.loading ? "Loading…" : "No results found."}</span>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="pager">
        <button
          className="secondary"
          disabled={history.length === 1}
          onClick={() => setHistory(history.slice(0, -1))}
        >
          Previous
        </button>
        <span>Page {history.length}</span>
        <button
          className="secondary"
          disabled={!page.data?.nextCursor}
          onClick={() => setHistory([...history, page.data.nextCursor])}
        >
          Next
        </button>
      </div>
    </section>
  );
}
