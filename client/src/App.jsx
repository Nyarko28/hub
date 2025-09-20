import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { Layout } from './components/Layout'

// Pages
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import BusinessIdeasPage from './pages/BusinessIdeasPage'
import ProfilePage from './pages/ProfilePage'
import AdminPage from './pages/AdminPage'
import NotFoundPage from './pages/NotFoundPage'
import Forum from './components/Forum'
import KYCPage from './pages/KYCPage'
import PushNotificationSetup from './components/PushNotificationSetup'
import Wallet from './components/Wallet'
import ForumTopicPage from './pages/ForumTopicPage'

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <div className="min-h-screen bg-gray-50">
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            
            {/* Forum route (public for now, can be protected if needed) */}
            <Route path="/forum" element={
              <Layout>
                <Forum />
              </Layout>
            } />
            <Route path="/forum/:topicId" element={
              <Layout>
                <ForumTopicPage />
              </Layout>
            } />

            {/* Protected routes */}

            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Layout>
                  <DashboardPage />
                </Layout>
              </ProtectedRoute>
            } />

            <Route path="/kyc" element={
              <ProtectedRoute>
                <Layout>
                  <KYCPage />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/ideas" element={
              <ProtectedRoute>
                <Layout>
                  <BusinessIdeasPage />
                </Layout>
              </ProtectedRoute>
            } />

            <Route path="/wallet" element={
              <ProtectedRoute>
                <Layout>
                  <Wallet />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/profile" element={
              <ProtectedRoute>
                <Layout>
                  <ProfilePage />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/admin" element={
              <ProtectedRoute requiredRole="admin">
                <Layout>
                  <AdminPage />
                </Layout>
              </ProtectedRoute>
            } />
            
            {/* 404 page */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </div>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
