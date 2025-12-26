export default function MetricBox({
  label,
  value,
  unit,
  color = "text-white",
}) {
  return (
    <div className="bg-[#0c0c0e] p-4 flex flex-col justify-center h-20">
      <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider mb-1">
        {label}
      </div>
      <div className="flex items-baseline gap-1">
        <span className={`text-xl font-bold font-mono ${color}`}>{value}</span>
        <span className="text-[10px] text-zinc-600">{unit}</span>
      </div>
    </div>
  );
}
