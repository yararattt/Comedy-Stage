export const getToken = (): string | null => {
  if (typeof window === "undefined") {
    // мы на сервере, localStorage нет
    return null;
  }
  return localStorage.getItem("authToken");
};

export const setToken = (token: string) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("authToken", token);
  }
};

export const removeToken = () => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("authToken");
  }
};
