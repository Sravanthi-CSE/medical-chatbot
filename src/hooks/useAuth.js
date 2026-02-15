import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

/**
 * Custom hook to use Auth context
 * @returns {Object} - Auth context value with all auth methods
 * @throws {Error} - If used outside AuthProvider
 */
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}

export default useAuth;
