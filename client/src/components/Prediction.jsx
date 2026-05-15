import { useState, useEffect } from 'react';
import {
    AreaChart, Area, BarChart, Bar,
    XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine
} from 'recharts';

const API = 'http://localhost:5000';

function CustomTooltip({ active, payload, label }) {
    if (!active || !payload?.length) return null;
    return (
        <div style={{ background: 'rgba(11,30,45,0.95)', border: '1px solid rgba(0,123,255,0.4)', borderRadius: '0.75rem', padding: '0.75rem 1rem', fontSize: '0.8rem' }}>
            <div style={{ color: 'rgba(139,167,196,0.9)', marginBottom: '4px' }}>{label}</div>
            {payload.map(p => (
                <div key={p.name} style={{ color: p.color, fontWeight: 700 }}>{p.name}: {parseFloat(p.value).toFixed(3)} kWh</div>
            ))}
        </div>
    );
}

export default function Prediction({ history }) {
    const [prediction, setPrediction] = useState(null);
    const [tab, setTab] = useState('24h');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const res = await fetch(`${API}/prediction`);
                const data = await res.json();
                setPrediction(data);
            } catch { /* backend may not be ready */ }
            setLoading(false);
        };
        load();
        const interval = setInterval(load, 30000); // refresh every 30s
        return () => clearInterval(interval);
    }, []);

    const chartData = prediction ? (tab === '24h' ? prediction.daily : prediction.weekly) : [];
    const peakPoint = chartData.length ? chartData.reduce((a, b) => (a.kWh > b.kWh ? a : b)) : null;

    return (
        <div className="fade-in-up">
            <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                    <div className="page-title">AI Prediction</div>
                    <div className="page-subtitle">LSTM-based energy forecasting & anomaly detection</div>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    {prediction && (
                        <div style={{ padding: '0.4rem 0.875rem', background: 'rgba(0,255,156,0.1)', border: '1px solid rgba(0,255,156,0.3)', borderRadius: '2rem', fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent)' }}>
                            🧠 Confidence: {(prediction.confidence * 100).toFixed(1)}%
                        </div>
                    )}
                    <div className="tab-group">
                        <button className={`tab-btn ${tab === '24h' ? 'active' : ''}`} onClick={() => setTab('24h')}>24 Hours</button>
                        <button className={`tab-btn ${tab === '7d' ? 'active' : ''}`} onClick={() => setTab('7d')}>7 Days</button>
                    </div>
                </div>
            </div>

            {/* Forecast Chart */}
            <div className="glass-card chart-card" style={{ marginBottom: '1.25rem' }}>
                <div className="chart-title">
                    <span>🔮 {tab === '24h' ? 'Next 24-Hour Forecast' : 'Next 7-Day Forecast'}</span>
                    {peakPoint && (
                        <span className="chart-label" style={{ color: 'var(--warning)' }}>
                            ⚡ Peak: {peakPoint.label} → {(peakPoint.kWh * 1000).toFixed(0)}W avg
                        </span>
                    )}
                </div>

                {loading ? (
                    <div style={{ height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                        <div className="loading-shimmer" style={{ width: '100%', height: 220, borderRadius: '0.75rem' }} />
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height={260}>
                        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="predGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#FF9F43" stopOpacity={0.35} />
                                    <stop offset="95%" stopColor="#FF9F43" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                            <XAxis dataKey="label" tick={{ fill: '#536d85', fontSize: 10 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: '#536d85', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${v} kWh`} />
                            <Tooltip content={<CustomTooltip />} />
                            {peakPoint && (
                                <ReferenceLine x={peakPoint.label} stroke="#FF9F43" strokeDasharray="4 4" label={{ value: 'Peak', fill: '#FF9F43', fontSize: 10 }} />
                            )}
                            <Area type="monotoneX" dataKey="kWh" stroke="#FF9F43" strokeWidth={2.5} fill="url(#predGrad)" dot={{ r: 3, fill: '#FF9F43', strokeWidth: 0 }} name="Forecast" />
                        </AreaChart>
                    </ResponsiveContainer>
                )}
            </div>

            {/* Insights */}
            <div className="grid-2" style={{ marginBottom: '1.25rem' }}>
                <div className="glass-card chart-card">
                    <div className="chart-title"><span>💡 Smart Insights 123</span></div>
                    {prediction?.insights?.map((ins, i) => (
                        <div key={i} className="insight-card" style={{ animationDelay: `${i * 0.08}s` }}>
                            <span className="insight-icon">{ins.icon}</span>
                            <span className="insight-text">{ins.text}</span>
                        </div>
                    ))}
                </div>

                {/* Anomalies */}
                <div className="glass-card chart-card">
                    <div className="chart-title">
                        <span>🚨 Anomaly Detection</span>
                        <span className="chart-label" style={{ color: prediction?.anomalies?.length ? 'var(--danger)' : 'var(--accent)' }}>
                            {prediction?.anomalies?.length ? `${prediction.anomalies.length} detected` : 'All Clear ✓'}
                        </span>
                    </div>
                    {prediction?.anomalies?.length === 0 && (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '120px', color: 'var(--text-muted)', gap: '0.5rem' }}>
                            <span style={{ fontSize: '2.5rem' }}>✅</span>
                            <span style={{ fontSize: '0.875rem' }}>No anomalies detected in recent data</span>
                        </div>
                    )}
                    {prediction?.anomalies?.map((a, i) => (
                        <div key={i} style={{ padding: '0.75rem', background: 'rgba(255,77,77,0.08)', border: '1px solid rgba(255,77,77,0.2)', borderRadius: '0.75rem', marginBottom: '0.5rem', fontSize: '0.8rem' }}>
                            <div style={{ fontWeight: 600, color: 'var(--danger)' }}>⚡ {a.power.toFixed(0)}W — {a.deviation.toFixed(1)}σ deviation</div>
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '2px' }}>{new Date(a.timestamp).toLocaleTimeString()}</div>
                        </div>
                    ))}

                    {/* History mini chart */}
                    {history.length > 10 && (
                        <div style={{ marginTop: '1rem' }}>
                            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.5rem' }}>RECENT HISTORY</div>
                            <ResponsiveContainer width="100%" height={100}>
                                <BarChart data={history.slice(-24).map(h => ({ p: parseFloat((h.p).toFixed(0)) }))} barCategoryGap="10%">
                                    <Bar dataKey="p" fill="#007BFF" radius={[2, 2, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
