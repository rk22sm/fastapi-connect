// src/pages/RegisterPage.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api"; // axios instance

export default function RegisterPage() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password1, setPassword1] = useState("");
  const [password2, setPassword2] = useState("");
  const [role, setRole] = useState("developer"); // or "client"
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (password1 !== password2) {
      setError("Passwords do not match");
      return;
    }
    if (password1.length > 72) {
      setError("Password cannot be longer than 72 characters");
      return;
    }
    if (password1.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    try {
      const registerResponse = await api.post("/auth/register", {
        username: fullName,
        email,
        password: password1.slice(0, 72),
        role,
        membership_plan: "free", 
      });

      const token = registerResponse.data.access_token;
      localStorage.setItem("token", token);
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

      await api.post("/users/me", {
        username: fullName,
        headline: "",
        bio: "",
        skills: [],
        goals: [],
        profile_picture: "",
        experience: [],
        location: "",
      });

      navigate("/users");
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.detail || "Something went wrong");
    }
  };

  return (
    <div className="container mx-auto flex flex-col items-center w-full">
      <div className="mt-20 flex items-center">
        <div className="w-10 h-10 rounded-lg bg-green-400 flex items-center justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-6 h-6 text-white"
          >
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
          </svg>
        </div>
        <span className="ml-3 text-2xl font-bold text-black">ConnectPro</span>
      </div>

      <div className="max-w-md w-full mt-5 p-6 bg-white shadow-lg rounded-lg">
        <h2 className="text-2xl font-semibold mb-2">Create an account</h2>
        <p className="text-sm mb-6 text-gray-500">
          Join thousands of entrepreneurs networking every day.
        </p>

        {/* Google Signup */}
        <a
          href="http://localhost:8000/api/auth/google/login"
          className="group mb-3 flex w-full items-center justify-center gap-3 rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm hover:border-emerald-200 hover:text-emerald-700"
        >
          <span className="text-2xl">G</span>
          <span>Continue with Google</span>
        </a>

        <div className="relative my-3">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-gray-300"></span>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-4 text-gray-500">Or continue with</span>
          </div>
        </div>

        {error && (
          <div className="mb-4 text-red-500 font-semibold text-sm">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Full Name
            </label>
            <input
              type="text"
              className="w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-emerald-500"
              placeholder="John Doe"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              className="w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-emerald-500"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              className="w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-emerald-500"
              placeholder="••••••••"
              value={password1}
              onChange={(e) => setPassword1(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Confirm Password
            </label>
            <input
              type="password"
              className="w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-emerald-500"
              placeholder="••••••••"
              value={password2}
              onChange={(e) => setPassword2(e.target.value)}
              required
            />
          </div>

          <div className="flex gap-4 mt-2">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="role"
                value="developer"
                checked={role === "developer"}
                onChange={(e) => setRole(e.target.value)}
              />
              Developer
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="role"
                value="client"
                checked={role === "client"}
                onChange={(e) => setRole(e.target.value)}
              />
              Client
            </label>
          </div>

          <button
            type="submit"
            className="w-full bg-green-600 text-white py-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            Create account
          </button>
        </form>

        <p className="mt-4 text-sm text-gray-600">
          Already have an account?{" "}
          <a href="/login" className="text-green-600 hover:underline">
            Sign in
          </a>
        </p>
      </div>
    </div>
  );
}
