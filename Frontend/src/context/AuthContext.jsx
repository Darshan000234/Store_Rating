import { useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import { SessionContext } from "./session";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [problem, setProblem] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    api
      .get("/auth/me", { signal: controller.signal })
      .then(({ data }) => setUser(data.user))
      .catch((error) => {
        if (controller.signal.aborted) return;
        if (error.response?.status === 401) setUser(null);
        else setProblem(errorMessage(error));
      })
      .finally(() => {
        if (!controller.signal.aborted) setReady(true);
      });

    const interceptor = api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401 && error.config?.url !== "/auth/login") setUser(null);
        return Promise.reject(error);
      },
    );
    return () => {
      controller.abort();
      api.interceptors.response.eject(interceptor);
    };
  }, [attempt]);

  async function login(email, password) {
    const { data } = await api.post("/auth/login", { email, password });
    setUser(data.user);
  }

  async function logout() {
    await api.post("/auth/logout");
    setUser(null);
  }

  if (!ready)
    return (
      <main>
        <p role="status">Loading account…</p>
      </main>
    );
  if (problem)
    return (
      <main>
        <p role="alert">{problem}</p>
        <button
          onClick={() => {
            setProblem("");
            setReady(false);
            setAttempt(attempt + 1);
          }}
        >
          Retry
        </button>
      </main>
    );

  return (
    <SessionContext.Provider value={{ user, login, logout }}>{children}</SessionContext.Provider>
  );
}
