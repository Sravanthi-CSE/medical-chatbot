/**
 * Authentication Service
 * Handles user login and signup with localStorage persistence
 */

export const authService = {
  /**
   * User registration
   * @param {string} email - User email
   * @param {string} name - User name
   * @param {string} password - User password
   * @returns {object} - {success: boolean, message: string, user: object}
   */
  signup: (email, name, password) => {
    // Validation
    if (!email || !name || !password) {
      return {
        success: false,
        message: "All fields are required"
      };
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return {
        success: false,
        message: "Please enter a valid email address"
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
    const existingUsers = JSON.parse(localStorage.getItem("users") || "[]");
    if (existingUsers.some(u => u.email === email)) {
      return {
        success: false,
        message: "Email already registered"
      };
    }

    // Create new user
    const newUser = {
      id: Date.now(),
      email,
      name,
      password, // Note: In production, this should be hashed
      createdAt: new Date().toISOString()
    };

    existingUsers.push(newUser);
    localStorage.setItem("users", JSON.stringify(existingUsers));

    return {
      success: true,
      message: "Account created successfully",
      user: { id: newUser.id, email, name }
    };
  },

  /**
   * User login
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {object} - {success: boolean, message: string, user: object}
   */
  login: (email, password) => {
    if (!email || !password) {
      return {
        success: false,
        message: "Email and password are required"
      };
    }

    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const user = users.find(u => u.email === email && u.password === password);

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
    localStorage.setItem("userId", user.id);

    return {
      success: true,
      message: "Login successful",
      user: currentUser
    };
  },

  /**
   * Get current logged-in user
   * @returns {object|null} - Current user or null
   */
  getCurrentUser: () => {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  },

  /**
   * Logout user
   */
  logout: () => {
    localStorage.removeItem("user");
    localStorage.removeItem("userId");
    localStorage.removeItem("medChat");
    localStorage.removeItem("chatHistory");
  },

  /**
   * Check if user is logged in
   * @returns {boolean}
   */
  isLoggedIn: () => {
    return !!localStorage.getItem("user");
  }
};
