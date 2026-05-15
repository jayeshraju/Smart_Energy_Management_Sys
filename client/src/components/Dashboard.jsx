import { useMemo } from 'react';
import {
    AreaChart, Area, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import { useAnimatedNumber, formatPower, formatTimeShort } from '../hooks/useUtils';

// ─── Circular SVG Gauge ───────────────────────────────────────────────────────
function CircularGauge({ value, max, color = '#007BFF', size = 180, label, unit }) {
    const r = (size / 2) * 0.78;
    const cx = size / 2, cy = size / 2;
    const angle = 240; // total arc degrees
    const startAngle = 150;

    const pct = Math.min(value / max, 1);
    const arcLen = (2 * Math.PI * r * angle) / 360;
    const dashOffset = arcLen - pct * arcLen;

    const polarToCartesian = (cx, cy, r, deg) => {
        const rad = (deg - 90) * (Math.PI / 180);
        return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
    };

    const describeArc = (cx, cy, r, startDeg, endDeg) => {
        const s = polarToCartesian(cx, cy, r, startDeg);
        const e = polarToCartesian(cx, cy, r, endDeg);
        const large = endDeg - startDeg > 180 ? 1 : 0;
        return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
    };

    const endAngle = startAngle + angle;
    const trackPath = describeArc(cx, cy, r, startAngle, endAngle);
    const fillPath = describeArc(cx, cy, r, startAngle, startAngle + pct * angle);

    return (
        <div className="gauge-wrap">
            <svg width={size} height={size} style={{ overflow: 'visible' }}>
                <defs>
                    <linearGradient id={`g_${label}`} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#007BFF" />
                        <stop offset="100%" stopColor={color} />
                    </linearGradient>
                    <filter id="glow">
                        <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                        <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
                    </filter>
                </defs>
                {/* Track */}
                <path d={trackPath} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="10" strokeLinecap="round" />
                {/* Fill */}
                <path d={fillPath} fill="none" stroke={`url(#g_${label})`} strokeWidth="10" strokeLinecap="round" filter="url(#glow)" style={{ transition: 'all 0.6s ease' }} />
                {/* Center Text */}
                <text x={cx} y={cy - 10} textAnchor="middle" fill="white" fontSize="22" fontWeight="900" fontFamily="Inter, sans-serif">
                    {typeof value === 'number' ? value.toFixed(1) : value}
                </text>
                <text x={cx} y={cy + 14} textAnchor="middle" fill="rgba(139,167,196,0.9)" fontSize="12" fontFamily="Inter, sans-serif">
                    {unit}
                </text>
            </svg>
            <span className="gauge-label">{label}</span>
        </div>
    );
}

// ─── Custom Tooltip ───────────────────────────────────────────────────────────
function CustomTooltip({ active, payload, label }) {
    if (!active || !payload?.length) return null;
    return (
        <div style={{ background: 'rgba(11,30,45,0.95)', border: '1px solid rgba(0,123,255,0.4)', borderRadius: '0.75rem', padding: '0.75rem 1rem', fontSize: '0.8rem' }}>
            <div style={{ color: 'rgba(139,167,196,0.9)', marginBottom: '4px' }}>{label}</div>
            {payload.map(p => (
                <div key={p.name} style={{ color: p.color, fontWeight: 700 }}>{p.name}: {parseFloat(p.value).toFixed(1)}{p.unit || ''}</div>
            ))}
        </div>
    );
}

// ─── Metric Card ──────────────────────────────────────────────────────────────
function MetricCard({ label, value, unit, delta, deltaDir, glowColor = '#007BFF', icon }) {
    const ref = useAnimatedNumber(value);
    return (
        <div className="glass-card metric-card fade-in-up">
            <div className="metric-glow" style={{ background: glowColor }} />
            <div className="metric-label">{icon} {label}</div>
            <div className="metric-value" ref={ref}>
                {typeof value === 'number' ? value.toFixed(1) : value}
                <span className="metric-unit">{unit}</span>
            </div>
            {delta !== undefined && (
                <div className={`metric-delta ${deltaDir}`}>
                    {deltaDir === 'up' ? '↑' : deltaDir === 'down' ? '↓' : '—'} {delta}
                </div>
            )}
        </div>
    );
}

// ─── Dashboard Component ──────────────────────────────────────────────────────
export default function Dashboard({ energyData, history }) {
    const powerRef = useAnimatedNumber(energyData?.power);

    const chartData = useMemo(() => {
        return history.slice(-40).map(h => ({
            label: formatTimeShort(h.t),
            power: parseFloat(h.p?.toFixed(1) || 0),
        }));
    }, [history]);

    const data = energyData || {};
    const isSpike = data.spike;

    return (
        <div className="fade-in-up">
            {/* Hero Power Display */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
                {/* Power Hero Card */}
                <div className="glass-card power-hero" style={{ position: 'relative', overflow: 'hidden' }}>
                    {isSpike && (
                        <div style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'var(--danger)', color: 'white', borderRadius: '0.5rem', padding: '3px 10px', fontSize: '0.7rem', fontWeight: 700, animation: 'pulse-badge 1s infinite' }}>
                            ⚡ SPIKE
                        </div>
                    )}
                    <div className="gauge-label" style={{ marginBottom: '0.5rem' }}>LIVE POWER CONSUMPTION</div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                        <span className="power-value-big" ref={powerRef} style={isSpike ? { filter: 'drop-shadow(0 0 20px #FF4D4D)' } : {}}>
                            {data.power ? (data.power / 1000).toFixed(2) : '0.00'}
                        </span>
                        <span className="power-unit-big">kW</span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                        Updated {data.timestamp ? new Date(data.timestamp).toLocaleTimeString() : '—'}
                    </div>
                    <div style={{ width: '100%', height: '60px', marginTop: '1rem' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData.slice(-20)}>
                                <defs>
                                    <linearGradient id="heroGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#007BFF" stopOpacity={0.4} />
                                        <stop offset="95%" stopColor="#007BFF" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <Area type="monotone" dataKey="power" stroke="#007BFF" fill="url(#heroGrad)" strokeWidth={2} dot={false} isAnimationActive={false} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Gauges */}
                <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
                    <CircularGauge value={data.voltage || 0} max={250} label="Voltage" unit="V" color="#00FF9C" size={140} />
                    <CircularGauge value={data.current || 0} max={30} label="Current" unit="A" color="#FF9F43" size={140} />
                    <CircularGauge value={data.powerFactor || 0} max={1} label="Power Factor" unit="PF" color="#48dbfb" size={140} />
                </div>
            </div>

            {/* Metric Cards Row */}
            <div className="grid-4" style={{ marginBottom: '1.25rem' }}>
                <MetricCard label="Total Energy" value={data.energy || 0} unit=" kWh" icon="⚡" glowColor="#007BFF" delta="Today" deltaDir="same" />
                <MetricCard label="CO₂ Footprint" value={data.co2 || 0} unit=" kg" icon="🌿" glowColor="#1dd1a1" delta="Cumulative" deltaDir="same" />
                <MetricCard label="Efficiency Score" value={data.efficiencyScore || 0} unit="/100" icon="📊" glowColor="#00FF9C" delta={(data.efficiencyScore || 0) > 70 ? 'Good' : 'Improve'} deltaDir={(data.efficiencyScore || 0) > 70 ? 'down' : 'up'} />
                <MetricCard label="Frequency" value={data.frequency || 50} unit=" Hz" icon="〰️" glowColor="#FF9F43" />
            </div>

            {/* Live Chart */}
            <div className="glass-card chart-card" style={{ marginBottom: '1.25rem' }}>
                <div className="chart-title">
                    <span>⚡ Live Power Stream</span>
                    <span className="chart-label">{chartData.length} data points</span>
                </div>
                <ResponsiveContainer width="100%" height={220}>
                    <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                        <defs>
                            <linearGradient id="powerGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#007BFF" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#007BFF" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                        <XAxis dataKey="label" tick={{ fill: '#536d85', fontSize: 10 }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                        <YAxis tick={{ fill: '#536d85', fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={v => `${v}W`} />
                        <Tooltip content={<CustomTooltip />} />
                        <Area type="monotone" dataKey="power" stroke="#007BFF" strokeWidth={2} fill="url(#powerGrad)" dot={false} isAnimationActive={false} name="Power" unit="W" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* Device breakdown */}
            {data.devices && (
                <div className="glass-card chart-card">
                    <div className="chart-title">
                        <span>🏠 Device Breakdown</span>
                        <span className="chart-label">{data.devices.filter(d => d.active).length} active</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
                        {data.devices.map(dev => (
                            <div key={dev.id} style={{
                                padding: '0.875rem 1rem',
                                borderRadius: '1rem',
                                background: dev.active ? 'rgba(0,123,255,0.08)' : 'rgba(255,255,255,0.02)',
                                border: `1px solid ${dev.active ? 'rgba(0,123,255,0.3)' : 'rgba(255,255,255,0.05)'}`,
                                display: 'flex', alignItems: 'center', gap: '0.75rem'
                            }}>
                                <span style={{ fontSize: '1.5rem' }}>{dev.icon}</span>
                                <div>
                                    <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>{dev.name}</div>
                                    <div style={{ fontSize: '0.75rem', color: dev.active ? 'var(--accent)' : 'var(--text-muted)', fontWeight: 700 }}>
                                        {dev.active ? `${dev.watts.toFixed(0)}W` : 'OFF'}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
