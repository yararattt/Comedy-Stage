// src/utils/useUserRole.ts
import { useContext } from "react";
import { AuthContext } from "../api/context/AuthContext";

export function useUserRole() {
    const { user, isLoading } = useContext(AuthContext);
  
    return {
      isLoading,
      username: user?.username,
      firstName: user?.first_name,
      secondName: user?.second_name,
      email: user?.email,
      user,
    };
  }
  
