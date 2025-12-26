let metricsView;
let allLogs = [];
let lastTotal = 0;
const FLUSH_MS = 100;
let wsUrl = "ws://localhost:8080";

self.onmessage = (e) => {
  if (e.data.type === "INIT") {
    metricsView = new Int32Array(e.data.buffer);
    if (e.data.url) {
      wsUrl = e.data.url;
    }
    connectSocket();
  }
};

function connectSocket() {
  const socket = new WebSocket(wsUrl);

  socket.onmessage = (event) => {
    const data = JSON.parse(event.data);

    Atomics.add(metricsView, 0, 1); // Total
    if (data.level === "CRITICAL") Atomics.add(metricsView, 1, 1);
    if (data.level === "ERROR") Atomics.add(metricsView, 2, 1);
    if (data.level === "WARN") Atomics.add(metricsView, 3, 1);

    allLogs.push(data);

    if (allLogs.length > 5000) {
      allLogs.shift();
    }
  };

  socket.onclose = () => {
    setTimeout(connectSocket, 2000);
  };
}

setInterval(() => {
  if (!metricsView) return;
  const currentTotal = Atomics.load(metricsView, 0);
  const lps = currentTotal - lastTotal;
  Atomics.store(metricsView, 4, lps);
  lastTotal = currentTotal;
}, 1000);

setInterval(() => {
  const latestLogs = allLogs.slice(-2000);
  self.postMessage({ type: "BATCH", payload: latestLogs });
}, FLUSH_MS);
