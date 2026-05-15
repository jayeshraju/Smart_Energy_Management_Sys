/**
 * AI Prediction Engine (mock LSTM simulation)
 * Generates realistic time-series forecasts and anomaly scores.
 */

const HOURLY_PROFILE = [0.4, 0.35, 0.3, 0.28, 0.3, 0.45, 0.75, 1.1, 1.0, 0.9, 0.85, 0.8, 0.88, 0.82, 0.78, 0.8, 0.95, 1.35, 1.4, 1.3, 1.2, 1.0, 0.8, 0.6];
const BASE_HOURLY_KWH = 0.55; // kWh per hour baseline

function jitter(v, p = 0.1) {
    return v * (1 + (Math.random() - 0.5) * 2 * p);
}

function generateDailyForecast() {
    const now = new Date();
    const points = [];
    for (let i = 0; i < 24; i++) {
        const hour = (now.getHours() + i) % 24;
        const kWh = parseFloat((jitter(BASE_HOURLY_KWH * HOURLY_PROFILE[hour], 0.12)).toFixed(3));
        const label = `${String(hour).padStart(2, "0")}:00`;
        points.push({ label, kWh, hour });
    }
    return points;
}

function generateWeeklyForecast() {
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const now = new Date();
    const points = [];
    for (let i = 0; i < 7; i++) {
        const d = new Date(now);
        d.setDate(d.getDate() + i);
        const dayKwh = parseFloat((jitter(BASE_HOURLY_KWH * 24 * 0.75, 0.15)).toFixed(2));
        points.push({ label: dayNames[d.getDay()], kWh: dayKwh });
    }
    return points;
}

function detectAnomalies(history) {
    if (history.length < 10) return [];
    const recent = history.slice(-30);
    const avg = recent.reduce((s, h) => s + h.p, 0) / recent.length;
    const stdDev = Math.sqrt(recent.reduce((s, h) => s + Math.pow(h.p - avg, 2), 0) / recent.length);
    return recent
        .filter(h => Math.abs(h.p - avg) > 2 * stdDev)
        .map(h => ({ timestamp: h.t, power: h.p, deviation: parseFloat(((h.p - avg) / stdDev).toFixed(2)) }));
}

function getInsights(dailyForecast) {
    const peakHour = dailyForecast.reduce((a, b) => (a.kWh > b.kWh ? a : b));
    const lowHour = dailyForecast.reduce((a, b) => (a.kWh < b.kWh ? a : b));
    const tomorrowTotal = dailyForecast.reduce((s, h) => s + h.kWh, 0).toFixed(2);

    return [
        { icon: "🔮", text: `Tomorrow's predicted usage: ${tomorrowTotal} kWh`, severity: "info" },
        { icon: "⚡", text: `Peak usage expected at ${peakHour.label} (${(peakHour.kWh * 1000).toFixed(0)}W)`, severity: "warning" },
        { icon: "🌙", text: `Lowest consumption at ${lowHour.label} — ideal for EV charging`, severity: "info" },
        { icon: "💰", text: `Shifting AC to off-peak could save ₹${(Math.random() * 30 + 15).toFixed(0)}/day`, severity: "tip" },
        { icon: "🌿", text: `Carbon footprint today: ${(tomorrowTotal * 0.233).toFixed(2)} kg CO₂`, severity: "eco" },
    ];
}

function getPrediction(history) {
    const daily = generateDailyForecast();
    const weekly = generateWeeklyForecast();
    return {
        daily,
        weekly,
        anomalies: detectAnomalies(history),
        insights: getInsights(daily),
        confidence: parseFloat((jitter(0.87, 0.05)).toFixed(3)),
    };
}

module.exports = { getPrediction };
