"use client";
import ArchItem from "@/components/ArchItem";
import LogRow from "@/components/LogRow";
import MetricBox from "@/components/MetricBox";
import React, { useEffect, useState, useRef } from "react";
import { Virtuoso } from "react-virtuoso";

export default function DataMonitor() {
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    critical: 0,
    errors: 0,
    warns: 0,
    lps: 0,
  });
  const [isPaused, setIsPaused] = useState(false);

  const workerRef = useRef(null);
  const metricsViewRef = useRef(null);
  const isPausedRef = useRef(isPaused);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    const WS_URL =
      process.env.NEXT_PUBLIC_WEBSOCKET_URL || "ws://localhost:8080";
    const buffer = new SharedArrayBuffer(1024);
    metricsViewRef.current = new Int32Array(buffer);

    workerRef.current = new Worker("/worker.js");
    workerRef.current.postMessage({ type: "INIT", buffer, url: WS_URL });

    workerRef.current.onmessage = (e) => {
      if (e.data.type === "BATCH") {
        if (!isPausedRef.current) {
          setLogs(e.data.payload);
        }
      }
    };

    const statsTimer = setInterval(() => {
      const mv = metricsViewRef.current;
      setStats({
        total: Atomics.load(mv, 0),
        critical: Atomics.load(mv, 1),
        errors: Atomics.load(mv, 2),
        warns: Atomics.load(mv, 3),
        lps: Atomics.load(mv, 4),
      });
    }, 100);

    return () => {
      workerRef.current?.terminate();
      clearInterval(statsTimer);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-300 font-mono flex flex-col">
      {/* --- TOP BAR: BRANDING & CONTROLS --- */}
      <header className="flex items-center justify-between px-6 py-4 bg-[#0c0c0e] border-b border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center font-black text-white shadow-lg shadow-blue-500/20">
            D
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight leading-none">
              DATA <span className="text-zinc-500">MONITOR</span>
            </h1>
            <p className="text-[10px] text-zinc-500 font-medium tracking-widest uppercase">
              High-Velocity Log Stream
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Connection Status Indicator */}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900 rounded border border-zinc-800">
            <div
              className={`w-2 h-2 rounded-full ${
                stats.lps > 0 ? "bg-emerald-500 animate-pulse" : "bg-red-500"
              }`}
            />
            <span className="text-[10px] font-bold text-zinc-400">
              {stats.lps > 0 ? "SOCKET CONNECTED" : "DISCONNECTED"}
            </span>
          </div>

          <button
            onClick={() => setIsPaused(!isPaused)}
            className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold border transition-all ${
              isPaused
                ? "bg-amber-500/10 border-amber-500 text-amber-500 hover:bg-amber-500/20"
                : "bg-zinc-800 border-zinc-700 hover:bg-zinc-700 text-white"
            }`}
          >
            {isPaused ? (
              <>
                <span>▶</span> RESUME LIVE TAIL
              </>
            ) : (
              <>
                <span>⏸</span> PAUSE STREAM
              </>
            )}
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* --- LEFT SIDEBAR: CONTEXT & EXPLANATION --- */}
        <aside className="w-80 border-r border-zinc-800 bg-[#0c0c0e] p-6 hidden lg:block overflow-y-auto">
          <div className="mb-8">
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">
              Project Context
            </h3>
            <p className="text-sm text-zinc-400 leading-relaxed mb-4">
              <strong className="text-white">What is this?</strong>
              <br />A simulation of a professional observability tool (like
              Datadog or Splunk) designed to handle extreme data velocity.
            </p>
            <p className="text-sm text-zinc-400 leading-relaxed mb-4">
              <strong className="text-white">Why did I build it?</strong>
              <br />
              Standard React apps freeze when rendering 1,000+ updates per
              second. I built this to demonstrate{" "}
              <strong>Performance Engineering</strong>.
            </p>
          </div>

          <div className="mb-8">
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">
              Architecture
            </h3>
            <ul className="space-y-3">
              <ArchItem
                title="Web Workers"
                desc="Offloads data ingestion to a background thread to keep the UI smooth."
              />
              <ArchItem
                title="SharedArrayBuffer"
                desc="Uses shared memory for zero-latency stat counters."
              />
              <ArchItem
                title="Virtualization"
                desc="Renders only visible DOM nodes to maintain 60 FPS."
              />
            </ul>
          </div>
        </aside>

        {/* --- MAIN CONTENT: STATS & LOGS --- */}
        <main className="flex-1 flex flex-col min-w-0 bg-black">
          {/* Metrics Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-zinc-800 border-b border-zinc-800">
            <MetricBox
              label="Ingestion Rate"
              value={stats.lps}
              unit="logs/sec"
            />
            <MetricBox
              label="Total Events"
              value={stats.total.toLocaleString()}
              unit="count"
            />
            <MetricBox
              label="Critical Errors"
              value={stats.critical}
              unit="events"
              color="text-red-500"
            />
            <MetricBox
              label="Warnings"
              value={stats.warns}
              unit="events"
              color="text-yellow-500"
            />
            {/* <MetricBox label="Active Services" value="4" unit="systems" /> */}
          </div>

          {/* Log Stream Area */}
          <div className="flex-1 relative">
            {isPaused && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 bg-amber-500 text-black px-4 py-1 rounded-full text-xs font-bold shadow-lg shadow-amber-900/20 flex items-center gap-2">
                <span>⏸ STREAM PAUSED</span>
                <span className="opacity-70 font-normal">
                  (Buffering logs in background...)
                </span>
              </div>
            )}

            <Virtuoso
              style={{ height: "100%" }}
              data={logs}
              followOutput={isPaused ? false : "smooth"}
              itemContent={(index, log) => <LogRow log={log} />}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
