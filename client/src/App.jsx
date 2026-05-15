import { useState } from 'react';
import { useSocket } from './hooks/useSocket';
import Dashboard from './components/Dashboard';
import Analytics from './components/Analytics';
import Prediction from './components/Prediction';
import AlertCenter from './components/AlertCenter';
import DeviceControl from './components/DeviceControl';
import Insights from './components/Insights';
import './index.css';

const PAGES = [
  { id: 'dashboard', label: 'Dashboard', icon: '⚡', section: 'main' },
  { id: 'analytics', label: 'Analytics', icon: '📈', section: 'main' },
  { id: 'prediction', label: 'AI Prediction', icon: '🔮', section: 'main' },
  { id: 'alerts', label: 'Alert Center', icon: '🔔', section: 'system' },
  { id: 'devices', label: 'Device Control', icon: '📱', section: 'system' },
  { id: 'insights', label: 'Energy Insights', icon: '💡', section: 'system' },
];

export default function App() {
  const [page, setPage] = useState('dashboard');
  const { energyData, history, alerts, setAlerts, connected } = useSocket();

  const unreadAlerts = alerts.filter(a => !a.read).length;

  const renderPage = () => {
    switch (page) {
      case 'dashboard': return <Dashboard energyData={energyData} history={history} />;
      case 'analytics': return <Analytics history={history} />;
      case 'prediction': return <Prediction history={history} />;
      case 'alerts': return <AlertCenter alerts={alerts} setAlerts={setAlerts} />;
      case 'devices': return <DeviceControl energyData={energyData} />;
      case 'insights': return <Insights energyData={energyData} />;
      default: return null;
    }
  };

  const mainPages = PAGES.filter(p => p.section === 'main');
  const systemPages = PAGES.filter(p => p.section === 'system');

  return (
    <div className="app-wrapper">
      {/* Sidebar */}
      <aside className="sidebar">
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="logo-icon"></div>
          <h1>Smart<span>Energy WORKING CI/CD123</span></h1>
        </div>

        {/* Main Pages */}
        <div className="nav-section">Main</div>
        {mainPages.map(p => (
          <div key={p.id} className={`nav-item ${page === p.id ? 'active' : ''}`} onClick={() => setPage(p.id)}>
            <span className="nav-icon">{p.icon}</span>
            <span>{p.label}</span>
          </div>
        ))}

        {/* System Pages */}
        <div className="nav-section" style={{ marginTop: '1.25rem' }}>System</div>
        {systemPages.map(p => (
          <div key={p.id} className={`nav-item ${page === p.id ? 'active' : ''}`} onClick={() => setPage(p.id)}>
            <span className="nav-icon">{p.icon}</span>
            <span>{p.label}</span>
            {p.id === 'alerts' && unreadAlerts > 0 && (
              <span className="alert-badge">{unreadAlerts}</span>
            )}
          </div>
        ))}

        {/* Sidebar Footer */}
        <div className="sidebar-footer">
          <span className={`status-dot ${connected ? 'live' : 'offline'}`} />
          <span>{connected ? 'Live · ESP32 Active' : 'Connecting...'}</span>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Top Bar */}
        <div className="topbar">
          <div className="topbar-badge">
            <span className={`status-dot ${connected ? 'live' : 'offline'}`} />
            {connected ? 'Real-time · 3s refresh' : 'Disconnected'}
          </div>
          <div className="topbar-badge">
            ⚡ {energyData ? `${(energyData.power / 1000).toFixed(2)} kW` : '— kW'}
          </div>
          <div className="topbar-badge">
            🌿 {energyData ? `${energyData.co2?.toFixed(2)} kg CO₂` : '—'}
          </div>
          <div className="topbar-badge" style={{ marginLeft: 'auto' }}>
            🕒 {new Date().toLocaleTimeString()}
          </div>
        </div>

        {/* Page */}
        {renderPage()}
      </main>
    </div>
  );
}
