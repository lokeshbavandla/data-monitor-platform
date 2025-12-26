export default function ArchItem({ title, desc }) {
  return (
    <li className="group">
      <div className="text-blue-400 text-xs font-bold mb-0.5 group-hover:text-blue-300 transition-colors">
        {title}
      </div>
      <div className="text-[11px] text-zinc-500 leading-snug">{desc}</div>
    </li>
  );
}
