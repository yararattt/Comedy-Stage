import React, { useState, useEffect, useCallback } from "react";
import { AuthContext } from "../api/context/AuthContext";
import { type User } from "../api/context/authService";
import strapi from "../api/strapi";
import { getToken, setToken, removeToken } from "../api/helpers";

const AuthProvider: React.FC<React.PropsWithChildren<{}>> = ({ children }) => {
  const [user, setUser] = useState<User | undefined>(undefined);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Загрузка текущего пользователя при старте
  useEffect(() => {
    const token = getToken();
    if (token) {
      setIsLoading(true);
      strapi
        .get<User>("/users/me")
        .then((res) => setUser(res.data))
        .catch(() => {
          removeToken();
          setUser(undefined);
        })
        .finally(() => setIsLoading(false));
    }
  }, []);

  // login
  const login = useCallback(async (identifier: string, password: string) => {
    setIsLoading(true);
    const { data } = await strapi.post<{
      jwt: string;
      user: User;
    }>("/auth/local", { identifier, password });
    setToken(data.jwt);
    setUser(data.user);
    setIsLoading(false);
  }, []);

  // register
  const register = useCallback(
    async (username: string, email: string, password: string) => {
      setIsLoading(true);
      const { data } = await strapi.post<{
        jwt: string;
        user: User;
      }>("/auth/local/register", { username, email, password });
      setToken(data.jwt);
      setUser(data.user);
      setIsLoading(false);
    },
    []
  );

  const checkAuth = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setUser(undefined);
      return;
    }
    setIsLoading(true);
    try {
      const res = await strapi.get<User>("/users/me");
      setUser(res.data);
    } catch {
      removeToken();
      setUser(undefined);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const logout = useCallback(() => {
    removeToken();
    setUser(undefined);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, isLoading, setUser, login, register, logout, checkAuth }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
