import { Navigate, Route, Routes } from "react-router-dom";
import { home, useAuth } from "./context/session";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ChangePassword from "./pages/ChangePassword";
import AdminDashboard from "./pages/AdminDashboard";
import ManageUsers from "./pages/ManageUsers";
import ManageStores from "./pages/ManageStores";
import Stores from "./pages/Stores";
import OwnerDashboard from "./pages/OwnerDashboard";

export default function App() {
  const { user } = useAuth();
  const landing = user ? home[user.role] : "/login";
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/login" element={user ? <Navigate to={landing} replace /> : <Login />} />
          <Route path="/signup" element={user ? <Navigate to={landing} replace /> : <Signup />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/password" element={<ChangePassword />} />
          </Route>
          <Route element={<ProtectedRoute role="ADMIN" />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<ManageUsers />} />
            <Route path="/admin/stores" element={<ManageStores />} />
          </Route>
          <Route element={<ProtectedRoute role="USER" />}>
            <Route path="/stores" element={<Stores />} />
          </Route>
          <Route element={<ProtectedRoute role="OWNER" />}>
            <Route path="/owner" element={<OwnerDashboard />} />
          </Route>
          <Route path="*" element={<Navigate to={landing} replace />} />
        </Routes>
      </main>
    </>
  );
}
