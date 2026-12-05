import {
  LayoutDashboard,
  ShieldAlert,
  Network,
  BrainCircuit,
  Bug,
  ClipboardList,
  Globe,
  FileBarChart,
  Settings,
  ShieldCheck,
  LogOut,
  ScrollText
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const Sidebar = ({ isOpen = false, onClose = () => {} }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/" },
    { name: "Threat Detection", icon: ShieldAlert, path: "/threat-detection" },
    { name: "Network Monitoring", icon: Network, path: "/network-monitoring" },
    { name: "AI Analysis", icon: BrainCircuit, path: "/ai-analysis" },
    { name: "Vulnerability Assessment", icon: Bug, path: "/vulnerability-assessment" },
    { name: "Incident Management", icon: ClipboardList, path: "/incident-management" },
    { name: "Threat Intelligence", icon: Globe, path: "/threat-intelligence" },
    { name: "Reports", icon: FileBarChart, path: "/reports" },
    { name: "Settings", icon: Settings, path: "/settings" }
  ];

  // Show Audit Logs only to administrators.
  if (user?.role === "admin") {
    menuItems.push({
      name: "Audit Logs",
      icon: ScrollText,
      path: "/audit-logs"
    });
  }

  const handleLogout = () => {
    logout();
    onClose();
    navigate("/login", { replace: true });
  };

  return (
    <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>

      <div className="sidebar-logo">
        <div className="logo-icon">
          <ShieldCheck size={28} />
        </div>

        <div>
          <h2>CyberGuard</h2>
          <span>INTELLIGENT SECURITY</span>
        </div>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-label">MAIN MENU</p>

        <nav className="sidebar-menu">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === "/"}
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-bottom">

        <button
          type="button"
          className="sidebar-link logout-button"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          <span>Logout</span>
        </button>

        <div className="system-status">
          <span className="status-dot"></span>
          <span>Security System Online</span>
        </div>

        <p>CyberGuard v1.0.0</p>
      </div>

    </aside>
  );
};

export default Sidebar;