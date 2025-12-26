import getLevelColor from "@/utils/getLevelColor";

export default function LogRow({ log }) {
  const date = new Date(log.timestamp);
  const timeStr = date.toLocaleTimeString("en-GB", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const ms = date.getMilliseconds().toString().padStart(3, "0");

  return (
    <div
      className={`flex gap-4 px-4 py-1 text-[11px] font-mono border-b border-zinc-900 hover:bg-zinc-900/50 transition-colors ${
        log.level === "CRITICAL" ? "bg-red-900/10" : ""
      }`}
    >
      <span className="text-zinc-600 w-24 shrink-0 select-none">
        {timeStr}.<span className="text-zinc-500">{ms}</span>
      </span>
      <span className={`w-16 font-bold shrink-0 ${getLevelColor(log.level)}`}>
        {log.level}
      </span>
      <span className="text-blue-500 w-32 shrink-0 truncate">
        {log.service}
      </span>
      <span className="text-zinc-400 truncate">{log.message}</span>
    </div>
  );
}
