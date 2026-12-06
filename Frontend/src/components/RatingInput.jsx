import { useState } from "react";
import toast from "react-hot-toast";
import api, { errorMessage } from "../api";

export default function RatingInput({ store, onSaved }) {
  const [value, setValue] = useState(store.myRating ?? "");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    try {
      await api.put("/stores/" + store.id + "/rating", { value: Number(value) });
      toast.success("Rating saved");
      onSaved();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="rating" onSubmit={submit}>
      <select
        aria-label={"Rate " + store.name}
        value={value}
        required
        onChange={(e) => setValue(e.target.value)}
      >
        <option value="">Choose</option>
        {[1, 2, 3, 4, 5].map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>
      <button disabled={busy || !value || Number(value) === store.myRating}>
        {busy ? "Saving…" : store.myRating == null ? "Submit" : "Update"}
      </button>
    </form>
  );
}
