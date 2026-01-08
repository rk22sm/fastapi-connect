// /router/index.tsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import IndexPage from '../pages/IndexPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import ProfilePage from '../pages/ProfilePage';
import MessagePage from '../pages/MessagePage';
import DiscoverPage from '../pages/DiscoverPage';
import NotFoundPage from '../pages/NotFoundPage';
import PublicLayout  from './publiclayout';
import PrivateLayout from './privatelayout';
import { PrivateRoute } from '../components/PrivateRoute';

export const AppRouter = () => {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route
          path="/"
          element={
            <PublicLayout>
              <IndexPage />
            </PublicLayout>
          }
        />

        <Route
          path="/login"
          element={
            <PublicLayout>
              <LoginPage />
            </PublicLayout>
          }
        />

        <Route
          path="/register"
          element={
            <PublicLayout>
              <RegisterPage />
            </PublicLayout>
          }
        />

        {/* Private Routes */}
        <Route
          path="/profile"
          element={
            
              <PrivateLayout>
                <ProfilePage />
              </PrivateLayout>
          }
        />

        <Route
          path="/message"
          element={
            <PrivateRoute>
              <PrivateLayout>
                <MessagePage />
              </PrivateLayout>
            </PrivateRoute>
          }
        />

        <Route
          path="/discover"
          element={
            <PrivateRoute>
              <PrivateLayout>
                <DiscoverPage />
              </PrivateLayout>
            </PrivateRoute>
          }
        />

        {/* Catch-all */}
        <Route
          path="*"
          element={
            <PublicLayout>
              <NotFoundPage />
            </PublicLayout>
          }
        />
      </Routes>
    </Router>

  );
};
