export default function AlertCenter({ alerts, setAlerts }) {
    const severityStyle = {
        danger: { dot: 'danger', border: 'rgba(255,77,77,0.25)', bg: 'rgba(255,77,77,0.06)' },
        warning: { dot: 'warning', border: 'rgba(255,159,67,0.25)', bg: 'rgba(255,159,67,0.06)' },
        info: { dot: 'info', border: 'rgba(72,219,251,0.2)', bg: 'rgba(72,219,251,0.04)' },
        eco: { dot: 'info', border: 'rgba(29,209,161,0.2)', bg: 'rgba(29,209,161,0.04)' },
    };

    const clearAll = async () => {
        try { await fetch('http://localhost:5000/alerts/clear', { method: 'POST' }); }
        catch { /* ignore */ }
        setAlerts([]);
    };

    const dismiss = (id) => setAlerts(prev => prev.filter(a => a.id !== id));

    const unread = alerts.filter(a => !a.read).length;

    return (
        <div className="fade-in-up">
            <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                    <div className="page-title">Alert Center</div>
                    <div className="page-subtitle">Real-time system notifications &amp; threshold alerts</div>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    {unread > 0 && (
                        <div style={{ padding: '0.4rem 0.875rem', background: 'rgba(255,77,77,0.15)', border: '1px solid rgba(255,77,77,0.4)', borderRadius: '2rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--danger)' }}>
                            {unread} Unread
                        </div>
                    )}
                    <button className="btn btn-ghost btn-sm" onClick={clearAll}>🗑 Clear All</button>
                </div>
            </div>

            {/* Summary badges */}
            <div className="grid-3" style={{ marginBottom: '1.25rem' }}>
                {['danger', 'warning', 'info'].map(sev => {
                    const count = alerts.filter(a => a.severity === sev).length;
                    const icons = { danger: '🔴', warning: '🟠', info: '🔵' };
                    const labels = { danger: 'Critical', warning: 'Warnings', info: 'Info' };
                    const colors = { danger: 'var(--danger)', warning: 'var(--warning)', info: 'var(--info)' };
                    return (
                        <div key={sev} className="glass-card metric-card">
                            <div className="metric-label">{icons[sev]} {labels[sev]}</div>
                            <div className="metric-value" style={{ color: colors[sev] }}>{count}</div>
                        </div>
                    );
                })}
            </div>

            {/* Alert List */}
            <div className="glass-card" style={{ overflow: 'hidden' }}>
                {alerts.length === 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 2rem', color: 'var(--text-muted)', gap: '0.75rem' }}>
                        <span style={{ fontSize: '3rem' }}>✅</span>
                        <span style={{ fontWeight: 600 }}>No alerts. System is operating normally.</span>
                    </div>
                ) : (
                    alerts.map(alert => {
                        const style = severityStyle[alert.severity] || severityStyle.info;
                        return (
                            <div
                                key={alert.id}
                                className="alert-item"
                                style={{ background: alert.read ? 'transparent' : style.bg, borderLeft: `3px solid ${style.border.replace('0.25', '0.7')}` }}
                            >
                                <div className={`alert-dot ${style.dot}`} />
                                <div style={{ flex: 1 }}>
                                    <div className="alert-msg">{alert.message}</div>
                                    <div className="alert-time">{new Date(alert.timestamp).toLocaleTimeString()} · {alert.type}</div>
                                </div>
                                <button
                                    onClick={() => dismiss(alert.id)}
                                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '1rem', padding: '0 0.25rem', lineHeight: 1 }}
                                >×</button>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
