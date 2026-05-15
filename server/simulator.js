/**
 * IoT Data Simulator
 * Mimics real ESP32 sensor data — voltage, current, power, and energy
 * with realistic fluctuations, time-of-day patterns, and occasional spikes.
 */

const devices = [
  { id: "dev_001", name: "AC Unit",       baseWatts: 1500, icon: "❄️" },
  { id: "dev_002", name: "Refrigerator",  baseWatts: 150,  icon: "🧊" },
  { id: "dev_003", name: "Water Heater",  baseWatts: 2000, icon: "🚿" },
  { id: "dev_004", name: "Washing Machine",baseWatts: 500,  icon: "👕" },
  { id: "dev_005", name: "Lighting",      baseWatts: 60,   icon: "💡" },
  { id: "dev_006", name: "Smart TV",      baseWatts: 120,  icon: "📺" },
];

let totalEnergyKwh = 24.7; // cumulative
let dataHistory = [];

function getTimeOfDayFactor() {
  const hour = new Date().getHours();
  // peak usage 7-9am and 6-10pm
  if ((hour >= 7 && hour <= 9) || (hour >= 18 && hour <= 22)) return 1.4;
  if (hour >= 0 && hour <= 5) return 0.5; // night
  return 1.0;
}

function jitter(base, pct = 0.1) {
  return base * (1 + (Math.random() - 0.5) * 2 * pct);
}

function generateDeviceData(deviceList, activeDeviceIds) {
  return deviceList.map(dev => {
    const isActive = activeDeviceIds.has(dev.id);
    const watts = isActive ? jitter(dev.baseWatts * getTimeOfDayFactor(), 0.08) : 0;
    return {
      ...dev,
      watts: parseFloat(watts.toFixed(1)),
      active: isActive,
    };
  });
}

// Track which devices are "on"
let activeDeviceIds = new Set(["dev_001", "dev_002", "dev_005", "dev_006"]);

function getActiveDeviceIds() {
  return activeDeviceIds;
}

function toggleDevice(deviceId) {
  if (activeDeviceIds.has(deviceId)) {
    activeDeviceIds.delete(deviceId);
  } else {
    activeDeviceIds.add(deviceId);
  }
  return activeDeviceIds.has(deviceId);
}

function generateFrame() {
  const tof = getTimeOfDayFactor();
  const devData = generateDeviceData(devices, activeDeviceIds);
  const totalPowerW = devData.reduce((sum, d) => sum + d.watts, 0);
  const voltage = jitter(230, 0.02); // 230V nominal
  const current = totalPowerW / voltage;
  const powerFactor = jitter(0.95, 0.02);

  // Spike logic (~3% chance)
  const spike = Math.random() < 0.03;
  const displayPower = spike ? totalPowerW * 1.6 : totalPowerW;

  // Accumulate energy in kWh (frame = 3s)
  totalEnergyKwh += (displayPower / 1000) * (3 / 3600);

  const frame = {
    timestamp: new Date().toISOString(),
    voltage: parseFloat(voltage.toFixed(1)),
    current: parseFloat(current.toFixed(2)),
    power: parseFloat(displayPower.toFixed(1)),
    energy: parseFloat(totalEnergyKwh.toFixed(3)),
    powerFactor: parseFloat(powerFactor.toFixed(3)),
    frequency: parseFloat(jitter(50, 0.002).toFixed(2)),
    devices: devData,
    spike,
    co2: parseFloat((totalEnergyKwh * 0.233).toFixed(2)), // kg CO2 per kWh (grid avg)
    efficiencyScore: Math.max(40, Math.min(100, Math.round(100 - (displayPower / 50)))),
  };

  // Keep 200-point history
  dataHistory.push({ t: frame.timestamp, p: frame.power, e: frame.energy });
  if (dataHistory.length > 200) dataHistory.shift();

  return frame;
}

function getHistory() {
  return dataHistory;
}

module.exports = { generateFrame, getHistory, toggleDevice, getActiveDeviceIds, devices };
