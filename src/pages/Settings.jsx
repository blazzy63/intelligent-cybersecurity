import {
  Settings,
  User,
  Shield,
  Bell,
  Lock,
  Database
} from 'lucide-react';

const SettingsPage = () => {
  return (
    <div className="module-page">

      <div className="module-heading">
        <div>
          <h1>System Settings</h1>
          <p>Manage your account and security preferences.</p>
        </div>

        <span className="module-status">
          <Settings size={16} />
          Configuration Centre
        </span>
      </div>

      <div className="module-section">

        <h3 className="settings-section-title">
          <User size={19} />
          Account Settings
        </h3>

        <div className="settings-item">
          <div>
            <h4>Administrator Profile</h4>
            <p>Manage your administrator information.</p>
          </div>
          <span>Administrator</span>
        </div>

        <div className="settings-item">
          <div>
            <h4>Account Security</h4>
            <p>Configure password and authentication settings.</p>
          </div>
          <Lock size={19} />
        </div>

      </div>

      <div className="module-section">

        <h3 className="settings-section-title">
          <Shield size={19} />
          Security Configuration
        </h3>

        <div className="settings-item">
          <div>
            <h4>Two-Factor Authentication</h4>
            <p>Add another layer of protection to your account.</p>
          </div>
          <span className="settings-disabled">Not configured</span>
        </div>

        <div className="settings-item">
          <div>
            <h4>Security Notifications</h4>
            <p>Manage important security notifications.</p>
          </div>
          <Bell size={19} />
        </div>

      </div>

      <div className="module-section">

        <h3 className="settings-section-title">
          <Database size={19} />
          System Configuration
        </h3>

        <div className="settings-item">
          <div>
            <h4>Database Connection</h4>
            <p>Database configuration will be managed by the backend.</p>
          </div>
          <span className="settings-disabled">Pending setup</span>
        </div>

      </div>

    </div>
  );
};

export default SettingsPage;