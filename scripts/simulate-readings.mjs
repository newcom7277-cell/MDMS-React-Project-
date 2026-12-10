// Phase 3 Live Meter Reading Simulator
// Usage: npm run simulate:readings -- --interval 10 --demo --spike

const args = process.argv.slice(2);
const getArg = (flag, fallback) => {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback;
};

const intervalSeconds = Math.max(3, Number(getArg("--interval", "10")) || 10);
const useSpike = args.includes("--spike");
const isDemo = args.includes("--demo");
const apiBase = process.env.MDMS_API_URL || "http://localhost:5178/api";

// Demo meters seeded in PostgreSQL
const meterIds = isDemo
  ? ["MTR-1001", "MTR-1002", "MTR-1003", "MTR-1049"]
  : ["MTR-1001", "MTR-1002"];

let tick = 0;

async function sendReading() {
  tick++;
  const meterId = meterIds[tick % meterIds.length];

  // Every 4th tick with --spike sends a high-consumption spike (e.g. 65-95 kWh)
  const isSpikeTick = useSpike && tick % 4 === 0;
  const consumptionKwh = isSpikeTick
    ? Number((65 + Math.random() * 30).toFixed(2))
    : Number((1.2 + Math.random() * 4.5).toFixed(2));

  try {
    const res = await fetch(`${apiBase}/MeterReadings/ingest`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        meterId,
        consumptionKwh,
        note: isSpikeTick ? "Simulated consumption spike" : "Simulated live reading",
      }),
    });

    const data = await res.json();
    const time = new Date().toLocaleTimeString();
    if (res.ok) {
      console.log(`[${time}] ${data.message}${data.alertCreated ? ` 🚨 ALERT CREATED (${data.alertId})` : ""}`);
    } else {
      console.warn(`[${time}] ${meterId}: ${data.message}`);
    }
  } catch (err) {
    console.error(`[${new Date().toLocaleTimeString()}] Failed to reach backend at ${apiBase}:`, err.message);
  }
}

console.log(`⚡ MDMS Live Reading Simulator started (interval: ${intervalSeconds}s, demo: ${isDemo}, spike: ${useSpike})`);
sendReading();
setInterval(sendReading, intervalSeconds * 1000);
