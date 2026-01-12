// pages/Login.tsx
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../api/api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();


  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    try {
      const formData = new URLSearchParams();
      formData.append("email", email); // email goes in username field
      formData.append("password", password);

      const res = await fetch("http://localhost:8000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email,
          password: password
        })
      });
      const data = await res.json();
      console.log("Login response:", data);

      if (data.access_token) localStorage.setItem("token", data.access_token);

      navigate("/users");
    } catch (err: any) {
      setError(err.message || "Login failed");
    }
  };


  const [url, setUrl] = useState("");

  useEffect(() => {
    api.get("/auth/google/login").then((res) => {
      setUrl(res.data.auth_url);
    });
  }, []);




  return (
    <div className="items-center  container mx-auto w-full flex flex-col">
      {/* Logo and header */}
      <div className="mt-20 inline-flex items-center">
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
            className="lucide lucide-users w-6 h-6 text-primary-foreground"
          >
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
          </svg>
        </div>
        <span className="text-3xl font-semibold text-center font-bold text-black-800 ml-3">
          ConnectPro
        </span>
      </div>

      {/* Form card */}
      <div className="max-w-md w-full mt-5 p-6 bg-white shadow-lg rounded-lg">
        <div className="text-2xl font-semibold text-left text-black-800">
          Welcome back
        </div>
        <div className="text-lg  text-left font-semibold mb-6 text-green-500">
          Sign in to your account to continue.
        </div>

        {/* GOOGLE LOGIN BUTTON */}
        <a
          href={url}
          className="group mb-3 inline-flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-1 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-200 hover:text-emerald-700"
        >
          <span className="inline-flex items-center justify-center text-2xl">G</span>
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

        {/* LOGIN FORM */}
        <form onSubmit={handleLogin}>
          <div className="space-y-2 mb-6">
            <label className="text-sm font-semibold text-slate-700">Email</label>
            <input
              type="email"
              placeholder="xxx@xxxxx.com"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-base placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="space-y-2 mb-6">
            <label className="text-sm font-semibold text-slate-700">Password</label>
            <input
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-base placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <div className="flex items-center justify-between">
              <a className="text-sm font-semibold text-emerald-600 hover:text-emerald-700" href="/reset-password">
                Forgot password?
              </a>
            </div>
          </div>

          {error && <p className="text-red-600 mb-4">{error}</p>}

          <button
            type="submit"
            className="w-full bg-green-600 text-white py-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            Sign in
          </button>
        </form>

        <div className="text-center mt-4">
          <p className="text-sm text-gray-600">
            Don't have an account?
            <a href="/register" className="bg-green-500 text-green-600 hover:underline ml-1">
              Sign up
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
