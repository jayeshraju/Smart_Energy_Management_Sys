const mongoose = require("mongoose");

// ─── Database Connection ──────────────────────────────────────────────────────
async function connectDB() {
    try {
        const mongoURI = process.env.MONGODB_URI || "mongodb://localhost:27017/smartenergy";
        
        await mongoose.connect(mongoURI);
        
        console.log("✅ Connected to MongoDB successfully!");
        return mongoose.connection;
    } catch (error) {
        console.error("❌ MongoDB Connection Error:", error.message);
        process.exit(1);
    }
}

// ─── Alert Schema ──────────────────────────────────────────────────────────────
const alertSchema = new mongoose.Schema({
    id: { type: Number, required: true },
    type: { type: String, enum: ["threshold", "spike", "change", "device", "custom"], required: true },
    message: { type: String, required: true },
    severity: { type: String, enum: ["info", "warning", "danger"], default: "warning" },
    timestamp: { type: Date, default: Date.now },
    read: { type: Boolean, default: false },
});

// Auto-delete alerts older than 30 days
alertSchema.index({ timestamp: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });

const Alert = mongoose.model("Alert", alertSchema);

// ─── Energy Data Schema (for historical storage) ────────────────────────────────
const energyDataSchema = new mongoose.Schema({
    timestamp: { type: Date, default: Date.now },
    voltage: { type: Number },
    current: { type: Number },
    power: { type: Number, required: true },
    energy: { type: Number },
    source: { type: String, enum: ["simulator", "esp32"], default: "simulator" },
});

// Auto-delete energy data older than 90 days
energyDataSchema.index({ timestamp: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });

const EnergyData = mongoose.model("EnergyData", energyDataSchema);

// ─── Device State Schema ───────────────────────────────────────────────────────
const deviceStateSchema = new mongoose.Schema({
    deviceId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    icon: { type: String },
    active: { type: Boolean, default: false },
    lastToggled: { type: Date, default: Date.now },
});

const DeviceState = mongoose.model("DeviceState", deviceStateSchema);

module.exports = {
    connectDB,
    Alert,
    EnergyData,
    DeviceState,
};
