export default function Insights({ energyData }) {
    const score = energyData?.efficiencyScore || 72;
    const co2 = energyData?.co2 || 0;
    const energy = energyData?.energy || 0;

    // Efficiency score ring
    const size = 160, r = 60, cx = size / 2, cy = size / 2;
    const circumference = 2 * Math.PI * r;
    const arcAngle = 270;
    const arcLen = (circumference * arcAngle) / 360;
    const dashOffset = arcLen - (score / 100) * arcLen;
    const startAngle = 135;
    const polarToCartesian = (cx, cy, r, deg) => {
        const rad = (deg - 90) * (Math.PI / 180);
        return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
    };
    const describeArc = (cx, cy, r, s, e) => {
        const A = polarToCartesian(cx, cy, r, s);
        const B = polarToCartesian(cx, cy, r, e);
        const large = e - s > 180 ? 1 : 0;
        return `M ${A.x} ${A.y} A ${r} ${r} 0 ${large} 1 ${B.x} ${B.y}`;
    };
    const endAngle = startAngle + arcAngle;
    const trackPath = describeArc(cx, cy, r, startAngle, endAngle);
    const fillPath = describeArc(cx, cy, r, startAngle, startAngle + (score / 100) * arcAngle);

    const scoreColor = score >= 75 ? '#00FF9C' : score >= 50 ? '#FF9F43' : '#FF4D4D';
    const scoreLabel = score >= 75 ? 'Excellent' : score >= 50 ? 'Average' : 'Poor';

    const tips = [
        { icon: '❄️', tip: 'Set AC to 24°C instead of 22°C to save up to 12% energy', saving: '₹45/day' },
        { icon: '💡', tip: 'Replace remaining incandescent bulbs with LED equivalents', saving: '₹30/day' },
        { icon: '🧺', tip: 'Run washing machine during off-peak hours (10 AM–4 PM)', saving: '₹18/day' },
        { icon: '🚿', tip: 'Schedule water heater using timer — avoid idle heating', saving: '₹25/day' },
        { icon: '📺', tip: 'Enable auto-sleep on TV and monitors after 10 min idle', saving: '₹12/day' },
    ];

    return (
        <div className="fade-in-up">
            <div style={{ marginBottom: '1.5rem' }}>
                <div className="page-title">Energy Insights</div>
                <div className="page-subtitle">AI-generated optimization recommendations</div>
            </div>

            <div className="grid-2-1" style={{ marginBottom: '1.25rem' }}>
                {/* Tips */}
                <div className="glass-card chart-card">
                    <div className="chart-title"><span>🤖 AI Recommendations</span></div>
                    {tips.map((t, i) => (
                        <div key={i} className="insight-card" style={{ animationDelay: `${i * 0.07}s` }}>
                            <span className="insight-icon">{t.icon}</span>
                            <div style={{ flex: 1 }}>
                                <div className="insight-text">{t.tip}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 700, marginTop: '3px' }}>Est. savings: {t.saving}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Score + CO2 */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    {/* Efficiency Score Ring */}
                    <div className="glass-card chart-card" style={{ flex: 1 }}>
                        <div className="chart-title"><span>📊 Efficiency Score</span></div>
                        <div className="score-ring-wrap">
                            <svg width={size} height={size} style={{ overflow: 'visible' }}>
                                <defs>
                                    <filter id="scoreGlow">
                                        <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                                        <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
                                    </filter>
                                </defs>
                                <path d={trackPath} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="12" strokeLinecap="round" />
                                <path d={fillPath} fill="none" stroke={scoreColor} strokeWidth="12" strokeLinecap="round" filter="url(#scoreGlow)" style={{ transition: 'all 0.8s ease' }} />
                                <text x={cx} y={cy - 10} textAnchor="middle" fill={scoreColor} fontSize="28" fontWeight="900" fontFamily="Inter">{score}</text>
                                <text x={cx} y={cy + 16} textAnchor="middle" fill="rgba(139,167,196,0.8)" fontSize="12" fontFamily="Inter">{scoreLabel}</text>
                            </svg>
                        </div>
                    </div>

                    {/* CO2 */}
                    <div className="glass-card metric-card">
                        <div className="metric-label">🌿 Carbon Footprint</div>
                        <div className="metric-value" style={{ color: 'var(--eco)' }}>{co2.toFixed(2)}<span className="metric-unit"> kg CO₂</span></div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>{energy.toFixed(2)} kWh consumed</div>
                    </div>

                    {/* Savings estimate */}
                    <div className="glass-card metric-card" style={{ background: 'rgba(0,255,156,0.05)', borderColor: 'rgba(0,255,156,0.2)' }}>
                        <div className="metric-label">💰 Potential Daily Savings</div>
                        <div className="metric-value" style={{ color: 'var(--accent)' }}>₹130<span className="metric-unit">/day</span></div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>If all tips applied</div>
                    </div>
                </div>
            </div>
        </div>
    );
}
