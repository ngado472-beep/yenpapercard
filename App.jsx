import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { apiRequest } from './utils/api';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import TemplatesPage from './pages/TemplatesPage';
import DesignerPage from './pages/DesignerPage';
import GuidePage from './pages/GuidePage';
import InvitePage from './pages/InvitePage';
import LoginPage from './pages/LoginPage';
import HostDashboardPage from './pages/HostDashboardPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

export default function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    apiRequest('/api/auth/me')
      .then((res) => setUser(res.user || null))
      .catch(() => setUser(null))
      .finally(() => setAuthReady(true));
  }, []);

  const handleLogout = async () => {
    await apiRequest('/api/auth/logout', { method: 'POST' });
    setUser(null);
  };

  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col">
        <Navbar user={user} onLogout={handleLogout} />
        <main className="flex-1">
          {!authReady ? (
            <div className="py-20 text-center text-sm text-[#656E66]">Đang khởi tạo YÊN Paper & Card...</div>
          ) : (
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/mau-thiep" element={<TemplatesPage />} />
              <Route path="/tu-thiet-ke" element={<DesignerPage user={user} />} />
              <Route path="/huong-dan" element={<GuidePage />} />
              <Route path="/invite/:slug" element={<InvitePage />} />
              <Route path="/invite/:slug/:token" element={<InvitePage />} />
              <Route path="/login" element={<LoginPage onAuthSuccess={setUser} />} />
              <Route path="/dashboard" element={<HostDashboardPage user={user} />} />
              <Route path="/admin" element={<AdminDashboardPage user={user} />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          )}
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
