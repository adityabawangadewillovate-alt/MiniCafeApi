import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { authApi } from "../api/auth.api";
import { authStorage } from "../api/axiosInstance";
import type { UserDto } from "../types/api.types";

interface AuthContextValue {
  user: UserDto | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => authStorage.getToken());
  const [user, setUser] = useState<UserDto | null>(() =>
    authStorage.getUser<UserDto>()
  );

  const login = async (email: string, password: string) => {
    const res = await authApi.login({ email, password });
    authStorage.setToken(res.token);
    authStorage.setUser(res.user);
    setToken(res.token);
    setUser(res.user);
  };

  const register = async (
    fullName: string,
    email: string,
    password: string
  ) => {
    const res = await authApi.register({ fullName, email, password });
    authStorage.setToken(res.token);
    authStorage.setUser(res.user);
    setToken(res.token);
    setUser(res.user);
  };

  const logout = () => {
    authStorage.clear();
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        isAdmin: user?.role === "Admin",
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
