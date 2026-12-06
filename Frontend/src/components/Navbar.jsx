import { useState } from "react";
import { NavLink } from "react-router-dom";
import toast from "react-hot-toast";
import { errorMessage } from "../api";
import { home, roleLabel, useAuth } from "../context/session";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [busy, setBusy] = useState(false);
  if (!user) return null;

  async function signOut() {
    setBusy(true);
    try {
      await logout();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <header>
      <nav aria-label="Main navigation">
        <strong>Store Rating</strong>
        <NavLink end to={home[user.role]}>
          {user.role === "USER" ? "Stores" : "Dashboard"}
        </NavLink>
        {user.role === "ADMIN" && (
          <>
            <NavLink to="/admin/users">Users</NavLink>
            <NavLink to="/admin/stores">Stores</NavLink>
          </>
        )}
        <NavLink to="/password">Change password</NavLink>
        <span className="account">
          {user.name} · {roleLabel[user.role]}
        </span>
        <button type="button" className="secondary" disabled={busy} onClick={signOut}>
          Log out
        </button>
      </nav>
    </header>
  );
}
