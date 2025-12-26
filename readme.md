# DataMonitor: High-Frequency Log Dashboard

**DataMonitor** is a project I built to answer one question: **"How do tools like render deployment logs or terminal logs handle thousands of updates per second without crashing the browser?"**

I wanted to push React to its breaking point and learn how to implement **Multi-threading** and **Shared Memory** in a real-world scenario. This dashboard simulates a high-velocity data stream (1,000+ logs/sec) and renders it at a smooth 60 FPS.

**🚀 Live Demo:** https://data-monitor-platform.vercel.app/

---

## 🧐 The Problem I Wanted to Solve

In standard React apps, we usually fetch data and `setState`. But when I tried doing this with a simulated "firehose" of 1,000 logs per second, the app became unusable:

1. **UI Freezes:** The main thread was too busy parsing JSON to respond to clicks.
2. **Memory Leaks:** Storing 50,000 logs in a standard array crashed the tab.
3. **Scroll Lag:** Rendering thousands of `<div>` elements killed the frame rate.

I built DataMonitor to learn how to bypass these limitations using **Web Workers** and **Virtualization**.

---

## 🛠️ Tech Stack & Tools

- **Frontend:** React (Next.js), Tailwind CSS
- **Performance:** Web Workers (for off-main-thread processing)
- **Memory:** SharedArrayBuffer & Atomics (for zero-copy data sharing)
- **Rendering:** React-Virtuoso (Virtual Scrolling)
- **Data Source:** Node.js WebSocket Server (Simulates a production cluster)

---

## 🧠 What I Built & How It Works

This project forced me to step outside the "React Comfort Zone" and interact with browser internals.

### 1. Offloading the "Heavy Lifting"

**Challenge:** Parsing incoming JSON on the Main Thread blocked the UI.

**My Approach:** I moved the WebSocket connection inside a **Web Worker**. The Worker receives the raw text, parses it, and filters it. This keeps the UI thread 100% free for rendering animations and user interactions.

### 2. Exploring Shared Memory

**Challenge:** Sending data from Worker → React using `postMessage` was still too slow because it has to "clone" the data every time.

**My Approach:** I experimented with **SharedArrayBuffer**.

- I created a byte array shared between the Worker and the Main Thread.
- The Worker updates counters (e.g., "Error Count") directly in this memory.
- React reads these bytes instantly without waiting for a message event.
- _Note: I used `Atomics` to ensure the threads didn't try to write to the same byte at the exact same time._

### 3. Handling the DOM

**Challenge:** Rendering a list of 10,000 logs is impossible in the DOM.

**My Approach:** I implemented **Windowing** (Virtualization). At any given second, only the ~20 logs actually visible on the screen exist in the DOM. As you scroll, they are recycled.

---

## 🚀 How to Run Locally

I’ve set this up so you can see the performance difference yourself.

1. **Clone the Repo:**

```bash
git clone https://github.com/lokeshbavandla/data-monitor-platform.git

```

2. **Start the "Firehose" Server:**

```bash
cd backend
npm install
npm run dev
# Starts emitting logs at localhost:8080

```

3. **Start the Dashboard:**

```bash
cd frontend
npm install
npm run dev
# Open http://localhost:3000

```

---

## 💡 Lessons Learned & "Gotchas"

Building this wasn't smooth sailing. Here is what I learned the hard way:

- **SharedArrayBuffer is strict:** You need specific HTTP headers (`Cross-Origin-Opener-Policy`) or the browser blocks it for security. I spent hours debugging why it wouldn't load!
- **Workers are isolated:** You can't just access `window` or `document` inside a worker. I had to rethink how to structure my code to be completely event-driven.
- **Race Conditions:** Understanding why `Atomics.add()` is necessary vs just `buffer[0]++` was a huge learning moment for me regarding thread safety.

---

## 🔮 Future Roadmap

If I were to turn this into a real product with a team, I’d love to work on:

- **Search:** Implementing a Regex search _inside_ the Worker to filter logs without blocking the UI.
- **Persistence:** Using IndexedDB to save logs so they survive a refresh.
- **Alerts:** Adding a browser notification trigger when "Error" rates spike.

---

### 📬 Connect with me

I am a Full Stack Builder who loves performance challenges. I’m looking for a team where I can contribute to complex features and continue learning from senior engineers.

- **LinkedIn:** http://www.linkedin.com/in/lokesh-bavandla
- **Email:** lokeshbavandla@gmail.com
