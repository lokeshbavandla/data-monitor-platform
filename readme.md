# DataMonitor ⚡

**A high-performance, browser-based observability dashboard designed to handle extreme data velocity (1,000+ logs/sec) without freezing the UI.**

![Project Preview](https://via.placeholder.com/800x400?text=DataMonitor+Dashboard+Preview)
_(Replace this link with a real screenshot of your dashboard)_

## 🚀 Why I Built This

I wanted to challenge the limits of what a frontend application can handle.

Most React dashboards work fine with standard API calls. But when I tried to simulate a "firehose" of real-time server logs (like professional tools Datadog or New Relic), standard React state management (`useState`) caused the browser to freeze and crash. The Main Thread simply couldn't handle rendering the UI and parsing thousands of JSON objects simultaneously.

I built **DataMonitor** to solve this specific engineering problem using **Multi-threading** and **Shared Memory** in the browser.

## 🛠️ The Engineering Challenges

### 1. The "Main Thread" Bottleneck

**Problem:** Processing 1,000 incoming WebSocket messages per second on the main thread blocked the UI, making the app unresponsive (scroll lag, frozen buttons).
**My Solution:** I offloaded the entire data ingestion and parsing logic to a **Web Worker**. This keeps the Main Thread free for UI rendering only.

### 2. The Communication Overhead

**Problem:** Sending data back and forth between the Worker and React using `postMessage` is slow because it clones the data.
**My Solution:** I implemented **SharedArrayBuffer** and **Atomics**. This creates a shared block of memory that both threads can access instantly. The Worker updates the counters (Errors, Criticals, Throughput) directly in memory, and React reads them without any message-passing overhead.

### 3. Rendering Thousands of DOM Nodes

**Problem:** A simple `.map()` of thousands of logs destroys browser memory and frame rate.
**My Solution:** I implemented **Windowing/Virtualization** (using `react-virtuoso`). The app only renders the ~20 logs currently visible on screen, while keeping the rest in memory.

---

## ⚙️ Tech Stack

- **Frontend:** React (Next.js), Tailwind CSS
- **Performance:** Web Workers, SharedArrayBuffer, Atomics API
- **Data Handling:** WebSocket, Circular Buffers
- **UI Components:** React-Virtuoso (Virtual scrolling)

---

## 📸 How It Works

1.  **Node.js Server:** Emits random log data at 1ms intervals (simulating a high-traffic production cluster).
2.  **Worker Thread:** Catches the data, parses the JSON, updates the Shared Memory counters, and buffers the logs.
3.  **Main Thread (React):**
    - Reads `SharedArrayBuffer` every 100ms to update the Stats Bar (0 impact on performance).
    - Receives a "batch" of logs from the worker only when necessary to update the list view.

---

## 📦 How to Run

1.  **Clone the repository**

    ```bash
    git clone [https://github.com/yourusername/lumina-monitor.git](https://github.com/yourusername/lumina-monitor.git)
    cd lumina-monitor
    ```

2.  **Install dependencies**

    ```bash
    npm install
    ```

3.  **Start the Simulation Server**

    ```bash
    node server.js
    ```

4.  **Run the Frontend** (in a separate terminal)

    ```bash
    npm run dev
    ```

5.  Open [http://localhost:3000](http://localhost:3000) to see the stream.

---

## 🔮 Future Scope & Roadmap

If I were to expand this into a production SaaS product, I would add:

- **🔍 Search & Highlight:** Implementing a regex filter inside the Worker to search millions of logs instantly.
- **📊 Data Visualization:** Adding a canvas-based Sparkline chart to visualize error spikes over time.
- **💾 Persistence:** Using IndexedDB to store logs locally so they persist after a page refresh.
- **🔔 Alerting System:** Triggering browser notifications when "Critical" error velocity exceeds a threshold.

---

## 👨‍💻 Author

**[Your Name]**
_Full Stack Developer | Performance Enthusiast_

I love building web apps that are fast, responsive, and handle complex data constraints.
[LinkedIn] | [Portfolio] | [Email]
