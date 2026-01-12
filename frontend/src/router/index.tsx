import { Routes, Route } from "react-router-dom";
import PublicLayout from "./publiclayout";
import PrivateLayout from "./privatelayout";
import { PrivateRoute } from "../components/PrivateRoute";

import IndexPage from "../pages/IndexPage";
import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import ProfilePage from "../pages/ProfilePage";
import MessagePage from "../pages/MessagePage";
import DiscoverPage from "../pages/DiscoverPage";
import NotFoundPage from "../pages/NotFoundPage";
import GoogleCallback from "../pages/GoolgleCallback";

export const AppRouter = () => {
  return (
    <Routes>
      {/* PUBLIC ROUTES */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<IndexPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/auth/google/callback" element={<GoogleCallback />} />
      </Route>

      {/* PRIVATE ROUTES */}
      <Route
        element={
          <PrivateRoute>
            <PrivateLayout />
          </PrivateRoute>
        }
      >
        <Route path="/users" element={<ProfilePage />} />
        <Route path="/message" element={<MessagePage />} />
        <Route path="/discover" element={<DiscoverPage />} />
       
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};
