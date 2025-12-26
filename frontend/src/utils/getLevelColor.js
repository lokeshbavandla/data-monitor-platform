export default function getLevelColor(level) {
  const map = {
    CRITICAL: "text-red-500",
    ERROR: "text-orange-500",
    WARN: "text-yellow-500",
    DEBUG: "text-zinc-500",
    INFO: "text-blue-400",
  };
  return map[level] || "text-zinc-400";
}
