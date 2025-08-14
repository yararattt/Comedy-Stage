import strapi from "../strapi";
import { setToken, removeToken } from "../helpers";

export interface User {
  id: number;
  username: string;
  email: string;
  first_name?: string;
  second_name?: string;
}

export interface AuthResponse {
  jwt: string;
  user: User;
}

// Логин
export const login = async (
  identifier: string,
  password: string
): Promise<AuthResponse> => {
  const res = await strapi.post<AuthResponse>("/auth/local", {
    identifier,
    password,
  });
  setToken(res.data.jwt);
  return res.data;
};

// Регистрация
export const register = async (
  username: string,
  email: string,
  password: string,
  first_name?: string,
  second_name?: string
): Promise<AuthResponse> => {
  const res = await strapi.post<AuthResponse>("/auth/local/register", {
    username,
    email,
    password,
    first_name,
    second_name,
  });
  setToken(res.data.jwt);
  return res.data;
};

// Получить текущего пользователя
export const getMe = async (): Promise<User> => {
  const res = await strapi.get<User>("/users/me");
  return res.data;
};

// Логаут (просто удаляет токен)
export const logout = () => {
  removeToken();
};
