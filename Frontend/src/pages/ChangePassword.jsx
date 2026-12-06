import { useState } from "react";
import toast from "react-hot-toast";
import api, { errorMessage } from "../api";

export default function ChangePassword() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const { currentPassword, newPassword, confirm } = Object.fromEntries(new FormData(form));
    if (newPassword !== confirm) return setError("New passwords do not match.");
    setError("");
    setBusy(true);
    try {
      await api.patch("/auth/password", { currentPassword, newPassword });
      form.reset();
      toast.success("Password updated");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel narrow">
      <h1>Change password</h1>
      <form onSubmit={submit} className="form">
        <label>
          Current password
          <input name="currentPassword" type="password" autoComplete="current-password" required />
        </label>
        <label>
          New password
          <input
            name="newPassword"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={16}
            pattern={String.raw`(?=.*[A-Z])(?=.*[\p{P}\p{S}]).{8,16}`}
            required
          />
          <small>8–16 characters, including an uppercase letter and a special character.</small>
        </label>
        <label>
          Confirm new password
          <input name="confirm" type="password" autoComplete="new-password" required />
        </label>
        {error && <p role="alert">{error}</p>}
        <button disabled={busy}>{busy ? "Saving…" : "Update password"}</button>
      </form>
    </section>
  );
}
