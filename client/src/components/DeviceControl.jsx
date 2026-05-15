import { useState } from 'react';

const API = 'http://localhost:5000';

export default function DeviceControl({ energyData }) {
    const devices = energyData?.devices || [];

    const toggle = async (deviceId) => {
        try {
            await fetch(`${API}/devices/${deviceId}/toggle`, { method: 'POST' });
        } catch { /* ignore — UI updates via socket */ }
    };

    const totalWatts = devices.reduce((s, d) => s + d.watts, 0);
    const activeCount = devices.filter(d => d.active).length;

    return (
        <div className="fade-in-up">
            <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                    <div className="page-title">Device Control</div>
                    <div className="page-subtitle">Smart device management & automation</div>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                    <span style={{ color: 'var(--accent)' }}>{activeCount} ON</span>
                    <span>/ {devices.length} total</span>
                </div>
            </div>

            {/* Summary row */}
            <div className="grid-3" style={{ marginBottom: '1.25rem' }}>
                <div className="glass-card metric-card">
                    <div className="metric-label">🔌 Active Load</div>
                    <div className="metric-value">{(totalWatts / 1000).toFixed(2)}<span className="metric-unit"> kW</span></div>
                </div>
                <div className="glass-card metric-card">
                    <div className="metric-label">📱 Active Devices</div>
                    <div className="metric-value" style={{ color: 'var(--accent)' }}>{activeCount}</div>
                </div>
                <div className="glass-card metric-card">
                    <div className="metric-label">💰 Est. Cost/hr</div>
                    <div className="metric-value">₹{((totalWatts / 1000) * 6).toFixed(2)}</div>
                </div>
            </div>

            {/* Device Cards */}
            <div className="grid-2" style={{ marginBottom: '1.25rem' }}>
                {devices.map(dev => (
                    <div
                        key={dev.id}
                        className="glass-card device-card"
                        style={{
                            borderColor: dev.active ? 'rgba(0,255,156,0.3)' : 'rgba(255,255,255,0.07)',
                            background: dev.active ? 'rgba(0,255,156,0.04)' : 'rgba(13,30,50,0.75)',
                        }}
                    >
                        <div className="device-icon" style={{ background: dev.active ? 'rgba(0,255,156,0.12)' : 'rgba(255,255,255,0.04)', borderColor: dev.active ? 'rgba(0,255,156,0.3)' : 'transparent' }}>
                            {dev.icon}
                        </div>
                        <div className="device-info">
                            <div className="device-name">{dev.name}</div>
                            <div className="device-watts" style={{ color: dev.active ? 'var(--accent)' : 'var(--text-muted)' }}>
                                {dev.active ? `${dev.watts.toFixed(0)}W · Running` : 'Standby'}
                            </div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
                            <label className="toggle">
                                <input type="checkbox" checked={dev.active} onChange={() => toggle(dev.id)} />
                                <span className="toggle-slider" />
                            </label>
                            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}>{dev.active ? 'ON' : 'OFF'}</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Automation Rules (static for demo) */}
            <div className="glass-card chart-card">
                <div className="chart-title"><span>⚙️ Automation Rules</span><span className="chart-label">Smart scheduling</span></div>
                {[
                    { icon: '🌙', rule: 'Turn OFF AC at 11 PM daily', active: true },
                    { icon: '☀️', rule: 'Turn ON Water Heater at 6 AM', active: true },
                    { icon: '📊', rule: 'Alert when power > 3 kW for 10 min', active: false },
                    { icon: '⚡', rule: 'Switch to low-power mode during peak hours (7–9 PM)', active: false },
                ].map((r, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.875rem', background: 'rgba(255,255,255,0.02)', borderRadius: '0.875rem', marginBottom: '0.5rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                        <span style={{ fontSize: '1.25rem' }}>{r.icon}</span>
                        <span style={{ flex: 1, fontSize: '0.875rem', fontWeight: 500 }}>{r.rule}</span>
                        <label className="toggle">
                            <input type="checkbox" defaultChecked={r.active} />
                            <span className="toggle-slider" />
                        </label>
                    </div>
                ))}
            </div>
        </div>
    );
}
