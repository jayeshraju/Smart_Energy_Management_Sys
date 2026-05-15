import { useState, useEffect } from 'react';
import {
    AreaChart, Area, BarChart, Bar, LineChart, Line,
    XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend
} from 'recharts';

const API = 'http://localhost:5000';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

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

// Weekly usage mock data
function generateWeekly() {
    const today = new Date().getDay();
    return Array.from({ length: 7 }, (_, i) => ({
        day: DAYS[(today - 6 + i + 7) % 7],
        usage: parseFloat((4 + Math.random() * 4).toFixed(2)),
        cost: parseFloat((0.8 + Math.random() * 0.8).toFixed(2)),
    }));
}

// Monthly mock data
function generateMonthly() {
    return Array.from({ length: 30 }, (_, i) => ({
        day: `${i + 1}`,
        usage: parseFloat((3 + Math.sin(i / 3) * 2 + Math.random() * 1.5).toFixed(2)),
    }));
}

// Heatmap: 7 rows (days) × 24 cols (hours)
function generateHeatmap() {
    const profile = [0.2, 0.15, 0.1, 0.1, 0.12, 0.3, 0.7, 1.0, 0.9, 0.8, 0.75, 0.7, 0.75, 0.7, 0.65, 0.7, 0.9, 1.2, 1.3, 1.1, 1.0, 0.8, 0.6, 0.4];
    return Array.from({ length: 7 }, (_, d) =>
        Array.from({ length: 24 }, (_, h) => ({
            h, d,
            value: parseFloat((profile[h] * (0.7 + Math.random() * 0.6)).toFixed(2)),
        }))
    );
}

function heatColor(v, max) {
    const t = v / max;
    if (t < 0.33) return `rgba(0,123,255,${0.2 + t * 0.5})`;
    if (t < 0.66) return `rgba(255,159,67,${0.4 + t * 0.4})`;
    return `rgba(255,77,77,${0.5 + t * 0.5})`;
}

export default function Analytics({ history }) {
    const [tab, setTab] = useState('daily');
    const [weekly] = useState(generateWeekly);
    const [monthly] = useState(generateMonthly);
    const [heatmap] = useState(generateHeatmap);
    const [hoveredCell, setHoveredCell] = useState(null);

    const dailyData = history.slice(-40).reduce((acc, h, i, arr) => {
        if (i % 5 === 0) {
            const chunk = arr.slice(i, i + 5);
            const avg = chunk.reduce((s, x) => s + x.p, 0) / chunk.length;
            acc.push({ label: new Date(h.t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), usage: parseFloat((avg / 1000).toFixed(3)) });
        }
        return acc;
    }, []);

    const maxHeat = Math.max(...heatmap.flat().map(c => c.value));

    return (
        <div className="fade-in-up">
            <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                    <div className="page-title">Energy Analytics</div>
                    <div className="page-subtitle">Detailed usage patterns and consumption trends</div>
                </div>
                <div className="tab-group">
                    {['daily', 'weekly', 'monthly'].map(t => (
                        <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
                            {t.charAt(0).toUpperCase() + t.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Chart */}
            <div className="glass-card chart-card" style={{ marginBottom: '1.25rem' }}>
                <div className="chart-title">
                    <span>📈 {tab === 'daily' ? 'Today\'s Usage' : tab === 'weekly' ? 'Weekly Consumption' : 'Monthly Trend'}</span>
                </div>
                <ResponsiveContainer width="100%" height={260}>
                    {tab === 'daily' ? (
                        <AreaChart data={dailyData}>
                            <defs>
                                <linearGradient id="aGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#007BFF" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#007BFF" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                            <XAxis dataKey="label" tick={{ fill: '#536d85', fontSize: 10 }} tickLine={false} axisLine={false} />
                            <YAxis tick={{ fill: '#536d85', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${v} kWh`} />
                            <Tooltip content={<CustomTooltip />} />
                            <Area type="monotone" dataKey="usage" stroke="#007BFF" strokeWidth={2} fill="url(#aGrad)" dot={false} name="Usage" />
                        </AreaChart>
                    ) : tab === 'weekly' ? (
                        <BarChart data={weekly} barCategoryGap="30%">
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                            <XAxis dataKey="day" tick={{ fill: '#536d85', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: '#536d85', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${v} kWh`} />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar dataKey="usage" fill="#007BFF" radius={[6, 6, 0, 0]} name="Usage" />
                            <Bar dataKey="cost" fill="#00FF9C" radius={[6, 6, 0, 0]} name="Cost (₹)" />
                        </BarChart>
                    ) : (
                        <AreaChart data={monthly}>
                            <defs>
                                <linearGradient id="mGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#00FF9C" stopOpacity={0.25} />
                                    <stop offset="95%" stopColor="#00FF9C" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                            <XAxis dataKey="day" tick={{ fill: '#536d85', fontSize: 9 }} axisLine={false} tickLine={false} interval={4} />
                            <YAxis tick={{ fill: '#536d85', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${v} kWh`} />
                            <Tooltip content={<CustomTooltip />} />
                            <Area type="monotone" dataKey="usage" stroke="#00FF9C" strokeWidth={2} fill="url(#mGrad)" dot={false} name="Usage" />
                        </AreaChart>
                    )}
                </ResponsiveContainer>
            </div>

            {/* Heatmap */}
            <div className="glass-card chart-card">
                <div className="chart-title">
                    <span>🌡️ Usage Heatmap (Hour × Day)</span>
                    {hoveredCell && (
                        <span className="chart-label">Day {DAYS[hoveredCell.d]}, {hoveredCell.h}:00 → {hoveredCell.value} kWh</span>
                    )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {heatmap.map((row, d) => (
                        <div key={d} style={{ display: 'flex', gap: '3px', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', width: '28px', textAlign: 'right' }}>{DAYS[d]}</span>
                            <div style={{ display: 'flex', gap: '3px', flex: 1 }}>
                                {row.map(cell => (
                                    <div
                                        key={cell.h}
                                        title={`${DAYS[d]} ${cell.h}:00 — ${cell.value} kWh`}
                                        onMouseEnter={() => setHoveredCell(cell)}
                                        onMouseLeave={() => setHoveredCell(null)}
                                        style={{
                                            flex: 1, height: '28px', borderRadius: '4px',
                                            background: heatColor(cell.value, maxHeat),
                                            cursor: 'pointer',
                                            transition: 'transform 0.15s',
                                        }}
                                        onMouseOver={e => e.currentTarget.style.transform = 'scaleY(1.3)'}
                                        onMouseOut={e => e.currentTarget.style.transform = 'scaleY(1)'}
                                    />
                                ))}
                            </div>
                        </div>
                    ))}
                    <div style={{ display: 'flex', gap: '3px', marginTop: '4px', paddingLeft: '36px' }}>
                        {Array.from({ length: 24 }, (_, h) => (
                            <div key={h} style={{ flex: 1, fontSize: '0.55rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                                {h % 4 === 0 ? h : ''}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
