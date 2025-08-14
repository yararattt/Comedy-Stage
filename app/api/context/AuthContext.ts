import { createContext } from "react";
import type { User } from "./authService";

export interface AuthContextType {
  user?: User;
  isLoading: boolean;
  setUser: (user: User | undefined) => void;
  login: (identifier: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string, first_name?: string, second_name?: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType>({
  user: undefined,
  isLoading: false,
  setUser: () => {},
  login: async () => {},
  register: async () => {},
  logout: () => {},
  checkAuth: async () => {},
});
