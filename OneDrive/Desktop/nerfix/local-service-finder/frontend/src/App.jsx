import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Pages
import HomePage          from './pages/HomePage';
import ServicesPage      from './pages/ServicesPage';
import ProviderDetailPage from './pages/ProviderDetailPage';
import BookingPage       from './pages/BookingPage';
import MyBookingsPage    from './pages/MyBookingsPage';
import ProviderDashboard from './pages/ProviderDashboard';
import AdminDashboard    from './pages/AdminDashboard';
import ProviderSetupPage from './pages/ProviderSetupPage';
import NotFoundPage      from './pages/NotFoundPage';

// Layout
import Navbar from './components/Navbar';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
        <Routes>
          <Route path="/"                    element={<HomePage />} />
          <Route path="/services"            element={<ServicesPage />} />
          <Route path="/services/:category"  element={<ServicesPage />} />
          <Route path="/provider/:id"        element={<ProviderDetailPage />} />
          <Route path="/book/:providerId"    element={<BookingPage />} />
          <Route path="/my-bookings"         element={<MyBookingsPage />} />
          <Route path="/provider-dashboard"  element={<ProviderDashboard />} />
          <Route path="/provider-setup"      element={<ProviderSetupPage />} />
          <Route path="/admin"               element={<AdminDashboard />} />
          <Route path="*"                    element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
