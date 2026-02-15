/**
 * Error Handling Service
 * Provides custom error types, validation functions, and error recovery logic
 */

// Custom Error Types
export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
  }
}

export class AuthenticationError extends Error {
  constructor(message) {
    super(message);
    this.name = "AuthenticationError";
  }
}

export class AuthorizationError extends Error {
  constructor(message) {
    super(message);
    this.name = "AuthorizationError";
  }
}

export class ServerError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name = "ServerError";
    this.statusCode = statusCode;
  }
}

export class InputError extends Error {
  constructor(message, field = null) {
    super(message);
    this.name = "InputError";
    this.field = field;
  }
}

// Validation Functions
export const validators = {
  /**
   * Validate email format
   * @param {string} email - Email to validate
   * @returns {object} - { isValid, error }
   */
  email: (email) => {
    if (!email) {
      return { isValid: false, error: "Email is required" };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return { isValid: false, error: "Please enter a valid email address" };
    }

    if (email.length > 255) {
      return { isValid: false, error: "Email is too long" };
    }

    return { isValid: true, error: null };
  },

  /**
   * Validate password strength
   * @param {string} password - Password to validate
   * @returns {object} - { isValid, error, strength }
   */
  password: (password) => {
    if (!password) {
      return {
        isValid: false,
        error: "Password is required",
        strength: "none"
      };
    }

    if (password.length < 6) {
      return {
        isValid: false,
        error: "Password must be at least 6 characters long",
        strength: "weak"
      };
    }

    if (password.length < 8) {
      return {
        isValid: true,
        error: null,
        strength: "weak",
        suggestion: "Consider using more than 8 characters for better security"
      };
    }

    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);

    let strength = "weak";
    if (hasUpperCase && hasLowerCase && hasNumber) strength = "strong";
    else if ((hasUpperCase || hasNumber) && hasLowerCase) strength = "medium";

    return {
      isValid: true,
      error: null,
      strength: strength,
      requirements: {
        minLength: password.length >= 8,
        hasUpperCase,
        hasLowerCase,
        hasNumber,
        hasSpecialChar
      }
    };
  },

  /**
   * Validate name field
   * @param {string} name - Name to validate
   * @returns {object} - { isValid, error }
   */
  name: (name) => {
    if (!name) {
      return { isValid: false, error: "Name is required" };
    }

    if (name.length < 2) {
      return { isValid: false, error: "Name must be at least 2 characters" };
    }

    if (name.length > 100) {
      return { isValid: false, error: "Name is too long" };
    }

    const nameRegex = /^[a-zA-Z\s'-]+$/;
    if (!nameRegex.test(name)) {
      return {
        isValid: false,
        error: "Name can only contain letters, spaces, hyphens, and apostrophes"
      };
    }

    return { isValid: true, error: null };
  },

  /**
   * Validate symptom input
   * @param {string} input - User input describing symptoms
   * @returns {object} - { isValid, error }
   */
  symptomInput: (input) => {
    if (!input) {
      return {
        isValid: false,
        error: "Please describe your symptoms to get assistance"
      };
    }

    const trimmedInput = input.trim();

    if (trimmedInput.length < 3) {
      return {
        isValid: false,
        error: "Please provide more details about your symptoms (at least 3 characters)"
      };
    }

    if (trimmedInput.length > 500) {
      return {
        isValid: false,
        error: "Symptom description is too long. Please keep it under 500 characters"
      };
    }

    // Check for validation (only letters, numbers, common punctuation, spaces)
    const validCharsRegex = /^[a-zA-Z0-9\s.,'-]+$/;
    if (!validCharsRegex.test(trimmedInput)) {
      return {
        isValid: false,
        error: "Please use only letters, numbers, and basic punctuation"
      };
    }

    return { isValid: true, error: null };
  },

  /**
   * Validate password confirmation
   * @param {string} password - Password
   * @param {string} confirm - Password confirmation
   * @returns {object} - { isValid, error }
   */
  passwordMatch: (password, confirm) => {
    if (password !== confirm) {
      return { isValid: false, error: "Passwords do not match" };
    }
    return { isValid: true, error: null };
  }
};

// Error Handler Utility
export const errorHandler = {
  /**
   * Format error message for display
   * @param {Error} error - Error object
   * @returns {string} - User-friendly error message
   */
  format: (error) => {
    if (error instanceof ValidationError) {
      return error.message || "Please check your input and try again";
    }
    if (error instanceof AuthenticationError) {
      return error.message || "Authentication failed. Please log in again";
    }
    if (error instanceof AuthorizationError) {
      return error.message || "You don't have permission to perform this action";
    }
    if (error instanceof ServerError) {
      return error.message || "Server error. Please try again later";
    }
    if (error instanceof InputError) {
      return error.message || "Invalid input. Please check and try again";
    }
    return error.message || "An unexpected error occurred";
  },

  /**
   * Log error for debugging
   * @param {Error} error - Error to log
   * @param {string} context - Where error occurred
   */
  log: (error, context = "Error") => {
    console.error(`[${context}]`, {
      name: error.name,
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString()
    });
  },

  /**
   * Check if error is retryable
   * @param {Error} error - Error to check
   * @returns {boolean}
   */
  isRetryable: (error) => {
    if (error instanceof ServerError) {
      // Retry on 5xx errors or specific 4xx errors
      return error.statusCode >= 500 || [408, 429].includes(error.statusCode);
    }
    return false;
  },

  /**
   * Get appropriate retry delay
   * @param {number} attemptNumber - Which attempt this is (1, 2, 3...)
   * @returns {number} - Milliseconds to wait
   */
  getRetryDelay: (attemptNumber) => {
    // Exponential backoff: 1s, 2s, 4s, 8s, etc.
    return Math.min(1000 * Math.pow(2, attemptNumber - 1), 30000);
  }
};

// Async error wrapper for try-catch patterns
export const createAsyncHandler = (handler) => {
  return async (...args) => {
    try {
      return await handler(...args);
    } catch (error) {
      errorHandler.log(error, "AsyncHandler");
      throw error;
    }
  };
};

export default {
  validators,
  errorHandler,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  ServerError,
  InputError,
  createAsyncHandler
};
