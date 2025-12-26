const WebSocket = require("ws");

const wss = new WebSocket.Server({ port: 8080 });

console.log("Telemetry Server: Running on port 8080");

wss.on("connection", (ws) => {
  console.log("Client Connected");

  const interval = setInterval(() => {
    if (ws.readyState === WebSocket.OPEN) {
      const logLevels = ["INFO", "DEBUG", "WARN", "ERROR", "CRITICAL"];
      const services = [
        "API-Gateway",
        "Auth-Service",
        "Payment-Worker",
        "DB-Cluster-01",
      ];

      const data = {
        id: Math.random().toString(36).substring(2, 9),
        timestamp: Date.now(),
        level: logLevels[Math.floor(Math.random() * logLevels.length)],
        service: services[Math.floor(Math.random() * services.length)],
        message: `Packet drop detected at ${Math.random().toFixed(4)} offset`,
        metrics: {
          cpu: Math.floor(Math.random() * 100),
          ram: Math.floor(Math.random() * 100),
          latency: Math.floor(Math.random() * 250),
        },
      };
      ws.send(JSON.stringify(data));
    }
  }, 1); // 1ms interval = 1000 logs/sec

  ws.on("close", () => {
    console.log("Client Disconnected");
    clearInterval(interval);
  });
});
