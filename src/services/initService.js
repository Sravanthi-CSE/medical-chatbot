/**
 * Initialization Service
 * Sets up demo account and initial data on first app load
 */

export const initializeApp = () => {
  // Check if app has been initialized
  if (localStorage.getItem("app_initialized")) {
    return;
  }

  // Create demo accounts
  const demoUsers = [
    {
      id: 1,
      email: "demo@medcare.com",
      name: "Demo Patient",
      password: "demo123",
      createdAt: new Date().toISOString()
    },
    {
      id: 2,
      email: "john.doe@medcare.com",
      name: "John Doe",
      password: "password123",
      createdAt: new Date().toISOString()
    }
  ];

  // Save demo users to localStorage
  localStorage.setItem("users", JSON.stringify(demoUsers));

  // Mark app as initialized
  localStorage.setItem("app_initialized", "true");

  console.log("✅ App initialized successfully");
  console.log("📝 Demo credentials: demo@medcare.com / demo123");
};
