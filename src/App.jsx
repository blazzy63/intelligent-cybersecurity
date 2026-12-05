import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet
} from "react-router-dom";

import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";

import "./App.css";

import { AuthProvider } from "./context/AuthContext";

import ProtectedRoute from "./components/layout/ProtectedRoute";

import Sidebar from "./components/layout/Sidebar";
import Navbar from "./components/layout/Navbar";

import DashboardStats from "./components/dashboard/DashboardStats";
import ThreatDistribution from "./components/dashboard/ThreatDistribution";
import NetworkTraffic from "./components/dashboard/NetworkTraffic";
import SecurityEvents from "./components/dashboard/SecurityEvents";
import AISecurityAnalysis from "./components/dashboard/AISecurityAnalysis";
import SystemHealth from "./components/dashboard/SystemHealth";
import SecurityAlerts from "./components/dashboard/SecurityAlerts";

import ThreatDetection from "./pages/ThreatDetection";
import NetworkMonitoring from "./pages/NetworkMonitoring";
import AIAnalysis from "./pages/AIAnalysis";
import VulnerabilityAssessment from "./pages/VulnerabilityAssessment";
import IncidentManagement from "./pages/IncidentManagement";
import ThreatIntelligence from "./pages/ThreatIntelligence";
import Reports from "./pages/Reports";
import AuditLogs from "./pages/AuditLogs";
import SettingsPage from "./pages/Settings";

import Login from "./pages/Login";
import Register from "./pages/Register";

function Dashboard() {
  return (
    <>
      <div className="dashboard-heading">
        <h1>Welcome to CyberGuard</h1>
        <p>Your intelligent cybersecurity monitoring platform.</p>
      </div>

      <DashboardStats />
      <ThreatDistribution />
      <NetworkTraffic />
      <SecurityEvents />
      <AISecurityAnalysis />
      <SystemHealth />
      <SecurityAlerts />
    </>
  );
}

function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  useEffect(() => {
    document.body.classList.toggle("sidebar-active", sidebarOpen);

    return () => {
      document.body.classList.remove("sidebar-active");
    };
  }, [sidebarOpen]);

  return (
    <div className="app-container">

      {/* Mobile menu button */}
      <button
        type="button"
        className="mobile-menu-toggle"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        aria-label={sidebarOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={sidebarOpen}
      >
        {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={closeSidebar}
      />

      <main className="main-content">

        <Navbar />

        <div className="page-content">
          <Outlet />
        </div>

      </main>

    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>

        <Routes>

          <Route path="/login" element={<Login />} />

          <Route path="/register" element={<Register />} />

          <Route element={<ProtectedRoute />}>

            <Route element={<AppLayout />}>

              <Route path="/" element={<Dashboard />} />

              <Route
                path="/threat-detection"
                element={<ThreatDetection />}
              />

              <Route
                path="/network-monitoring"
                element={<NetworkMonitoring />}
              />

              <Route
                path="/ai-analysis"
                element={<AIAnalysis />}
              />

              <Route
                path="/vulnerability-assessment"
                element={<VulnerabilityAssessment />}
              />

              <Route
                path="/incident-management"
                element={<IncidentManagement />}
              />

              <Route
                path="/threat-intelligence"
                element={<ThreatIntelligence />}
              />

              <Route
                path="/reports"
                element={<Reports />}
              />

              <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
                <Route
                  path="/audit-logs"
                  element={<AuditLogs />}
                />
              </Route>

              <Route
                path="/settings"
                element={<SettingsPage />}
              />

            </Route>

          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>

      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;