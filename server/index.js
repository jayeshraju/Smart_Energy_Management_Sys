const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
require("dotenv").config();
const { generateFrame, getHistory, toggleDevice, devices } = require("./simulator");
const { getPrediction } = require("./ai_engine");
const { connectDB, Alert, EnergyData, DeviceState } = require("./db");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "*", methods: ["GET", "POST"] },
});

app.use(cors());
app.use(express.json());

// ─── MongoDB Integration ──────────────────────────────────────────────────────
const ALERT_LIMIT = 50;
let alertId = 1;

// ─── Alert Management (MongoDB) ────────────────────────────────────────────────
async function pushAlert(type, message, severity = "warning") {
    try {
        const alert = new Alert({
            id: alertId++,
            type,
            message,
            severity,
            timestamp: new Date(),
            read: false,
        });
        await alert.save();
        io.emit("alert", alert);
    } catch (error) {
        console.error("Error saving alert:", error);
    }
}

// Threshold-based alert logic
let lastPower = 0;
function checkAlerts(frame) {
    if (frame.power > 4000) pushAlert("threshold", `⚠ High Load: ${(frame.power / 1000).toFixed(1)}kW detected`, "danger");
    if (frame.spike) pushAlert("spike", `⚡ Sudden spike detected: ${(frame.power / 1000).toFixed(1)}kW`, "warning");
    if (Math.abs(frame.power - lastPower) > 1000 && lastPower > 0) pushAlert("change", `📈 Large power change: ${(frame.power - lastPower > 0 ? "+" : "")}${(frame.power - lastPower).toFixed(0)}W`, "info");
    lastPower = frame.power;
}

// ─── REST API ─────────────────────────────────────────────────────────────────
app.get("/health", (_, res) => res.json({ status: "ok", uptime: process.uptime() }));

app.get("/", (_, res) => res.json({ status: "ok", service: "SmartEnergy API v1.0" }));

app.get("/live", (_, res) => res.json(generateFrame()));

app.get("/analytics", (_, res) => {
    const history = getHistory();
    res.json({ history, count: history.length });
});

app.get("/prediction", (_, res) => {
    const history = getHistory();
    res.json(getPrediction(history));
});

app.get("/alerts", async (_, res) => {
    try {
        const alerts = await Alert.find().sort({ timestamp: -1 }).limit(ALERT_LIMIT);
        res.json(alerts);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post("/alerts/:id/read", async (req, res) => {
    try {
        const alertIdParam = req.params.id;
        if (!/^\d+$/.test(alertIdParam)) {
            return res.status(400).json({ error: "Alert id must be a positive integer" });
        }
        const requestedAlertId = Number(alertIdParam);
        if (!Number.isSafeInteger(requestedAlertId) || requestedAlertId < 1) {
            return res.status(400).json({ error: "Alert id must be a positive integer" });
        }

        const alert = await Alert.findOneAndUpdate(
            { id: requestedAlertId },
            { read: true },
            { new: true }
        );
        if (alert) {
            io.emit("alert_read", { id: alert.id });
            res.json(alert);
        } else {
            res.status(404).json({ error: "Not found" });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post("/alerts/clear", async (_, res) => {
    try {
        await Alert.deleteMany({});
        io.emit("alerts_cleared");
        res.json({ ok: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get("/devices", (_, res) => res.json(devices));

app.post("/devices/:id/toggle", (req, res) => {
    const { id } = req.params;
    const found = devices.find(d => d.id === id);
    if (!found) return res.status(404).json({ error: "Device not found" });
    const isNowOn = toggleDevice(id);
    pushAlert("device", `${found.icon} ${found.name} turned ${isNowOn ? "ON" : "OFF"}`, "info");
    io.emit("device_update", { deviceId: id, active: isNowOn });
    res.json({ deviceId: id, active: isNowOn });
});

app.post("/energy", (req, res) => {
    // Endpoint for real ESP32 POST payload
    const { voltage, current, power, energy } = req.body;
    if (!power) return res.status(400).json({ error: "power field required" });
    const frame = { timestamp: new Date().toISOString(), voltage, current, power, energy, source: "esp32" };
    io.emit("energy_data", frame);
    res.json({ ok: true });
});

// ─── WebSocket ────────────────────────────────────────────────────────────────
io.on("connection", (socket) => {
    console.log(`[WS] Client connected: ${socket.id}`);

    // Send current state immediately
    socket.emit("energy_data", generateFrame());
    socket.emit("history", getHistory());

    socket.on("disconnect", () => {
        console.log(`[WS] Client disconnected: ${socket.id}`);
    });
});

// ─── Real-time data broadcasting ─────────────────────────────────────────────
setInterval(() => {
    const frame = generateFrame();
    checkAlerts(frame);
    io.emit("energy_data", frame);
}, 3000); // every 3 seconds

const PORT = process.env.PORT || 5000;

// ─── Server Initialization ────────────────────────────────────────────────────
async function startServer() {
    try {
        // Connect to MongoDB
        await connectDB();
        
        // Start the server
        server.listen(PORT, () => {
            console.log(`\n🚀 SmartEnergy Server running on http://localhost:${PORT}`);
            console.log(`📡 WebSocket ready for real-time connections\n`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
}

startServer();
