import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/session";
import { errorMessage } from "../api";

const demoAccounts = [
  { label: "Normal user", email: "user01@store-demo.test" },
  { label: "Store owner", email: "owner01@store-demo.test" },
  { label: "Administrator", email: "admin@store-demo.test" },
];

const showDemo = import.meta.env.VITE_DEMO_LOGIN === "true" ||
  (import.meta.env.DEV && import.meta.env.VITE_DEMO_LOGIN !== "false");

export default function Login() {
  const { login } = useAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function signIn(email, password) {
    setError("");
    setBusy(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    return signIn(fields.get("email").trim(), fields.get("password"));
  }

  return (
    <section className="panel narrow">
      <p className="brand">Store Rating</p>
      <h1>Log in</h1>
      <form className="form" onSubmit={submit}>
        <label>
          Email
          <input name="email" type="email" autoComplete="username" required />
        </label>
        <label>
          Password
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        <button disabled={busy}>{busy ? "Logging in…" : "Log in"}</button>
      </form>
      {error && <p role="alert">{error}</p>}
      <p>New here? <Link to="/signup">Create an account</Link></p>
      {showDemo && (
        <section aria-labelledby="demo-title">
          <h2 id="demo-title">Try a demo account</h2>
          <div className="links">
            {demoAccounts.map(({ label, email }) => (
              <button key={email} type="button" className="secondary" disabled={busy}
                onClick={() => signIn(email, "StoreDemo!2026")}>{label}</button>
            ))}
          </div>
        </section>
      )}
    </section>
  );
}
