import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import AccountForm from "../components/AccountForm";
import api from "../api";

export default function Signup() {
  const navigate = useNavigate();
  async function signup(values) {
    await api.post("/auth/signup", values);
    toast.success("Account created. Please log in.");
    navigate("/login", { replace: true });
  }
  return (
    <section className="panel narrow">
      <h1>Create an account</h1>
      <AccountForm mode="signup" onSave={signup} buttonText="Sign up" />
      <p>
        <Link to="/login">Back to login</Link>
      </p>
    </section>
  );
}
