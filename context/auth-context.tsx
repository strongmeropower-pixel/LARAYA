import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type UserRole = "client" | "driver" | "admin";

export interface AuthUser {
  role: UserRole;
  name: string;
  email: string;
  subtitle: string;
}

const AUTH_STORAGE_KEY = "laraya.auth.v1";

export const DEFAULT_ROLE_PROFILES: Record<UserRole, AuthUser> = {
  client: {
    role: "client",
    name: "Juan Pérez García",
    email: "cliente@laraya.com",
    subtitle: "Pasajero · Turismo y Transporte Especial",
  },
  driver: {
    role: "driver",
    name: "Luis Rodríguez",
    email: "conductor@laraya.com",
    subtitle: "Conductor · Licencia 5ta · V-12.345.678",
  },
  admin: {
    role: "admin",
    name: "María González",
    email: "admin@laraya.com",
    subtitle: "Administrador de Operaciones y Flota",
  },
};

interface AuthContextValue {
  ready: boolean;
  user: AuthUser | null;
  login: (role: UserRole, email?: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(AUTH_STORAGE_KEY)
      .then((raw) => {
        if (!mounted) return;
        if (raw) {
          const parsed = JSON.parse(raw) as AuthUser;
          if (parsed && parsed.role) {
            setUser(parsed);
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setReady(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const login = useCallback((role: UserRole, email?: string) => {
    const base = DEFAULT_ROLE_PROFILES[role];
    const cleanEmail = email?.trim();
    const nextUser: AuthUser = {
      ...base,
      email: cleanEmail && cleanEmail.length > 0 ? cleanEmail : base.email,
    };
    setUser(nextUser);
    AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser)).catch(() => {});
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    AsyncStorage.removeItem(AUTH_STORAGE_KEY).catch(() => {});
  }, []);

  const value = useMemo(
    () => ({ ready, user, login, logout }),
    [ready, user, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return ctx;
}
