import { motion, type MotionValue } from "framer-motion";

const point = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return `${(100 + r * Math.cos(a)).toFixed(3)} ${(100 + r * Math.sin(a)).toFixed(3)}`;
};

export default function Wheel({ options, rotation }: { options: string[]; rotation: MotionValue<number> }) {
  const n = options.length, s = 360 / n;
  return (
    <div className="relative mx-auto aspect-square w-full max-w-md">
      <div aria-hidden className="absolute left-1/2 top-0 z-10 -translate-x-1/2 border-x-[12px] border-t-[24px] border-x-transparent" style={{ borderTopColor: "var(--text)" }} />
      <motion.div style={{ rotate: rotation }} className="size-full">
        <svg viewBox="0 0 200 200" role="img" aria-label={`Wheel with ${n} options`} className="size-full">
          <circle cx="100" cy="100" r="96" fill="var(--card)" stroke="#8B5CF6" strokeWidth="3" />
          {n > 1 && options.map((o, i) => (
            <g key={o}>
              <path d={`M100 100L${point(i * s, 94)}A94 94 0 ${s > 180 ? 1 : 0} 1 ${point((i + 1) * s, 94)}Z`} fill={`hsl(${(262 + i * (360 / n)) % 360} 60% ${i % 2 ? 36 : 46}%)`} />
              <text transform={`rotate(${(i + 0.5) * s - 90} 100 100)`} x="188" y="100" textAnchor="end" dominantBaseline="middle" fill="#fff" fontSize={n > 30 ? 4 : n > 16 ? 5.5 : 8}>
                {o.length > 14 ? o.slice(0, 13) + "…" : o}
              </text>
            </g>
          ))}
          <circle cx="100" cy="100" r="13" fill="var(--card)" stroke="#8B5CF6" strokeWidth="4" />
        </svg>
      </motion.div>
    </div>
  );
}
