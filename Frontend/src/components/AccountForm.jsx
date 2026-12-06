import { useState } from "react";
import { roleLabel } from "../context/session";
import { errorMessage } from "../api";

export default function AccountForm({ mode, onSave, buttonText }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    values.name = values.name.trim();
    values.address = values.address.trim();
    values.email = values.email.trim();
    if (values.name.length < 20) return setError("Enter a name of at least 20 characters.");
    if (!values.address) return setError("Enter an address.");
    if (values.ownerId === "") delete values.ownerId;
    if (values.ownerId) values.ownerId = Number(values.ownerId);
    setBusy(true);
    setError("");
    try {
      await onSave(values);
      form.reset();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      <label>
        Name (20–60 characters)
        <input name="name" minLength={20} maxLength={60} required />
      </label>
      <label>
        Email
        <input name="email" type="email" required />
      </label>
      <label>
        Address
        <textarea name="address" maxLength={400} required rows="2" />
      </label>
      {mode !== "store" && (
        <label>
          Password
          <input
            type="password"
            name="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={16}
            pattern={String.raw`(?=.*[A-Z])(?=.*[\p{P}\p{S}]).{8,16}`}
            required
          />
          <small>8–16 characters, including an uppercase letter and a special character.</small>
        </label>
      )}
      {mode === "admin" && (
        <label>
          Role
          <select name="role" defaultValue="USER">
            {Object.entries(roleLabel).map(([role, text]) => (
              <option key={role} value={role}>
                {text}
              </option>
            ))}
          </select>
        </label>
      )}
      {mode === "store" && (
        <label>
          Owner ID (optional)
          <input type="number" name="ownerId" min="1" step="1" />
          <small>Find the ID on the Users page by filtering for Store owner.</small>
        </label>
      )}
      {error && <p role="alert">{error}</p>}
      <button disabled={busy}>{busy ? "Saving…" : buttonText}</button>
    </form>
  );
}
