import { useState } from "react";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleLogin() {
    if (email === "admin@gmail.com" && password === "1234") {
      localStorage.setItem("user", email);
      onLogin(true);
    } else {
      alert("Wrong Email or Password");
    }
  }

  return (
    <div className="h-screen flex items-center justify-center bg-lightblue">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-80 text-center">

        <h1 className="text-2xl font-bold text-primary mb-6">
          🏥 Medical AI Login
        </h1>

        <input
          type="email"
          placeholder="Email"
          className="border p-3 w-full mb-4 rounded-xl"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="border p-3 w-full mb-4 rounded-xl"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          onClick={handleLogin}
          className="bg-primary text-white px-6 py-2 rounded-xl w-full hover:bg-secondary"
        >
          Login
        </button>

        <p className="text-xs text-gray-500 mt-4">
          Demo: admin@gmail.com / 1234
        </p>
      </div>
    </div>
  );
}
