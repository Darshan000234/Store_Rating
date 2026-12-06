import { createContext, useContext } from "react";

export const SessionContext = createContext(null);
export const home = { ADMIN: "/admin", USER: "/stores", OWNER: "/owner" };
export const roleLabel = { ADMIN: "Administrator", USER: "Normal user", OWNER: "Store owner" };

export function useAuth() {
  return useContext(SessionContext);
}
