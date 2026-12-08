import {
  useCallback,
  useMemo,
  useState,
} from "react";
import { AuthContext } from "./auth";

function getStoredAuth() {
  try {
    const storedAuth = window.localStorage.getItem("medislot-auth");
    if (!storedAuth) {
      return { user: null, token: null };
    }

    const auth = JSON.parse(storedAuth);
    if (auth?.user && typeof auth.token === "string" && auth.token) {
      return auth;
    }
  } catch {
    return { user: null, token: null };
  }

  return { user: null, token: null };
}

function AuthProvider({ children }) {
  const [auth, setAuth] = useState(getStoredAuth);

  const login = useCallback((nextUser, nextToken) => {
    const nextAuth = { user: nextUser, token: nextToken };
    setAuth(nextAuth);
    try {
      window.localStorage.setItem("medislot-auth", JSON.stringify(nextAuth));
    } catch (error) {
      console.error("Unable to persist the MediSlot login.", error);
    }
  }, []);

  const logout = useCallback(() => {
    setAuth({ user: null, token: null });
    try {
      window.localStorage.removeItem("medislot-auth");
    } catch (error) {
      console.error("Unable to clear the saved MediSlot login.", error);
    }
  }, []);

  const value = useMemo(
    () => ({
      user: auth.user,
      token: auth.token,
      isAuthenticated: Boolean(auth.user && auth.token),
      login,
      logout,
    }),
    [auth, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
