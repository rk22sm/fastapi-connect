import { useEffect } from "react";
import  api  from "../api/api";

import { useNavigate } from "react-router-dom";

export default function GoogleCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get("code");
    if (!code) return;

    api.get(`/auth/google/callback?code=${code}`).then((res) => {
      const { token, user } = res.data;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      // Navigate without full page reload
      navigate("/users");
    });
  }, []);
  
  return <div>Logging in…</div>;
}
