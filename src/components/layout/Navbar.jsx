import {
  Search,
  Bell,
  ChevronDown,
  ShieldCheck
} from 'lucide-react';

const Navbar = () => {

  return (
    <header className="navbar">

      <div className="navbar-title">
        <div>
          <h2>Security Overview</h2>
          <p>Monitor and protect your digital environment.</p>
        </div>
      </div>

      <div className="navbar-actions">

        <div className="search-box">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search security events..."
          />

          <span>Ctrl K</span>
        </div>

        <button className="notification-button" type="button">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <div className="navbar-profile">

          <div className="profile-avatar">
            <ShieldCheck size={20} />
          </div>

          <div className="profile-info">
            <h4>Administrator</h4>
            <span>Security Analyst</span>
          </div>

          <ChevronDown size={17} />

        </div>

      </div>

    </header>
  );
};

export default Navbar;