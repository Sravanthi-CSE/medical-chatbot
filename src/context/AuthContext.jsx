import { createContext, useState, useEffect, useCallback } from "react";

/**
 * AuthContext - Manages authentication state globally
 */
export const AuthContext = createContext();

/**
 * AuthProvider - Wraps app and provides auth state
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Initialize auth state from localStorage on mount
  useEffect(() => {
    const initAuth = () => {
      try {
        const savedUser = localStorage.getItem("user");
        if (savedUser) {
          const parsedUser = JSON.parse(savedUser);
          setUser(parsedUser);
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error("Error initializing auth:", error);
        // Clear corrupted data
        localStorage.removeItem("user");
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  /**
   * Register new user
   */
  const signup = useCallback((email, name, password) => {
    // Validation
    if (!email || !name || !password) {
      return {
        success: false,
        message: "All fields are required"
      };
    }

    // Password validation - minimum 6 characters
    if (password.length < 6) {
      return {
        success: false,
        message: "Password must be at least 6 characters"
      };
    }

    // Check if user already exists
    try {
      const existingUsers = JSON.parse(localStorage.getItem("users") || "[]");
      if (existingUsers.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        return {
          success: false,
          message: "Email already registered"
        };
      }

      // Create new user
      const newUser = {
        id: Date.now(),
        email: email.toLowerCase(),
        name,
        password, // Note: In production, this should be hashed with bcrypt
        createdAt: new Date().toISOString()
      };

      existingUsers.push(newUser);
      localStorage.setItem("users", JSON.stringify(existingUsers));

      return {
        success: true,
        message: "Account created successfully",
        user: { id: newUser.id, email: newUser.email, name: newUser.name }
      };
    } catch (error) {
      console.error("Signup error:", error);
      return {
        success: false,
        message: "An error occurred during signup"
      };
    }
  }, []);

  /**
   * Login user
   */
  const login = useCallback((email, password) => {
    if (!email || !password) {
      return {
        success: false,
        message: "Email and password are required"
      };
    }

    try {
      const users = JSON.parse(localStorage.getItem("users") || "[]");
      const user = users.find(
        u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
      );

      if (!user) {
        return {
          success: false,
          message: "Invalid email or password"
        };
      }

      // Store current user
      const currentUser = {
        id: user.id,
        email: user.email,
        name: user.name
      };

      localStorage.setItem("user", JSON.stringify(currentUser));
      setUser(currentUser);
      setIsAuthenticated(true);

      return {
        success: true,
        message: "Login successful",
        user: currentUser
      };
    } catch (error) {
      console.error("Login error:", error);
      return {
        success: false,
        message: "An error occurred during login"
      };
    }
  }, []);

  /**
   * Logout user
   */
  const logout = useCallback(() => {
    try {
      localStorage.removeItem("user");
      setUser(null);
      setIsAuthenticated(false);
      return { success: true, message: "Logged out successfully" };
    } catch (error) {
      console.error("Logout error:", error);
      return { success: false, message: "Error logging out" };
    }
  }, []);

  /**
   * Update user profile
   */
  const updateProfile = useCallback((updates) => {
    if (!user) {
      return { success: false, message: "No user logged in" };
    }

    try {
      const updatedUser = { ...user, ...updates };
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setUser(updatedUser);
      return { success: true, message: "Profile updated", user: updatedUser };
    } catch (error) {
      console.error("Update profile error:", error);
      return { success: false, message: "Error updating profile" };
    }
  }, [user]);

  /**
   * Check if email exists
   */
  const emailExists = useCallback((email) => {
    try {
      const users = JSON.parse(localStorage.getItem("users") || "[]");
      return users.some(u => u.email.toLowerCase() === email.toLowerCase());
    } catch (error) {
      console.error("Error checking email:", error);
      return false;
    }
  }, []);

  const value = {
    user,
    isAuthenticated,
    isLoading,
    signup,
    login,
    logout,
    updateProfile,
    emailExists
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
