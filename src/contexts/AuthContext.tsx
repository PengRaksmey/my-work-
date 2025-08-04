// contexts/AuthContext.tsx
import React, { createContext, useContext, useState } from "react";

type Role = { name: string; label: string };
interface AuthInfo {
  id?: number;
  fullname?: string;
  username?: string;
  email?: string;
  phone?: string;
  gender?: boolean;
  avatar?: string | null;
  is_active?: boolean;
  roles?: Role[];
  permissions?: string[];
  role_name?: string;
}

const AuthContext = createContext<{
  auth: AuthInfo;
  setAuth: React.Dispatch<React.SetStateAction<AuthInfo>>;
}>({
  auth: {},
  setAuth: () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [auth, setAuth] = useState<AuthInfo>({});

  return (
    <AuthContext.Provider value={{ auth, setAuth }}>
      {children}
    </AuthContext.Provider>
  );
};
