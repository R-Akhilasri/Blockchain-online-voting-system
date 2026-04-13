import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

const Login = () => {
  const navigate = useNavigate();

  const [role, setRole] = useState("voter");
  const [identity, setIdentity] = useState(""); // Aadhaar OR Voter ID
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = async () => {
    if (!identity || !password) {
      setMessage("Please enter all fields");
      return;
    }

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/login",
        {
          identity,   // backend will detect Aadhaar or voterId
          password,
          role,
        }
      );

      localStorage.setItem("token", res.data.token);
localStorage.setItem("role", res.data.role);
localStorage.setItem("userId", res.data.user._id);
window.dispatchEvent(new Event("storage"));
      if (res.data.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/");
      }

    } catch (err) {
      setMessage(err.response?.data?.message || "Login Failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#1e3a8a] to-[#2563eb]">
      
      <div className="w-[380px] p-8 rounded-2xl bg-white/10 backdrop-blur-xl shadow-2xl text-white">
        
        <h2 className="text-3xl font-bold text-center mb-2">
          Secure by <span className="text-[#2dd4bf]">Blockchain</span>
        </h2>

        <p className="text-center text-sm text-gray-200 mb-6">
          {role === "voter" ? "Voter Login" : "Admin Login"}
        </p>

        {/* Role Toggle */}
        <div className="flex mb-6 bg-white/20 rounded-lg p-1">
          <button
            onClick={() => setRole("voter")}
            className={`flex-1 py-2 rounded-md text-sm font-semibold transition ${
              role === "voter"
                ? "bg-[#2dd4bf] text-black"
                : "text-white"
            }`}
          >
            Voter
          </button>

          <button
            onClick={() => setRole("admin")}
            className={`flex-1 py-2 rounded-md text-sm font-semibold transition ${
              role === "admin"
                ? "bg-[#2dd4bf] text-black"
                : "text-white"
            }`}
          >
            Admin
          </button>
        </div>

        {/* Aadhaar OR Voter ID */}
        <input
          type="text"
          placeholder={
            role === "voter"
              ? "Aadhaar (12 digits) OR Voter ID"
              : "Admin Username"
          }
          value={identity}
          onChange={(e) => setIdentity(e.target.value)}
          className="w-full px-4 py-3 mb-4 rounded-lg text-black outline-none"
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-4 py-3 mb-4 rounded-lg text-black outline-none"
        />

        <button
          onClick={handleLogin}
          className="w-full py-3 bg-[#2dd4bf] text-black font-semibold rounded-lg hover:opacity-90 transition"
        >
          Login as {role === "voter" ? "Voter" : "Admin"}
        </button>

        {message && (
          <p className="text-red-200 text-sm mt-4 text-center">
            {message}
          </p>
        )}

        {role === "voter" && (
          <p className="text-center mt-6 text-sm">
            New user?{" "}
            <Link to="/register" className="underline font-semibold">
              Register
            </Link>
          </p>
        )}
      </div>
    </div>
  );
};

export default Login;