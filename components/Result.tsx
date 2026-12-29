"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

type Props = { winner: string; canRemove: boolean; onAgain: () => void; onRemove: () => void; onClose: () => void; quick: boolean };

export default function Result({ winner, canRemove, onAgain, onRemove, onClose, quick }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState("Copy Result");
  useEffect(() => { ref.current?.showModal(); }, []);
  const copy = () => navigator.clipboard.writeText(winner).then(() => setCopied("Copied"), () => setCopied("Copy failed"));
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="winner" className="card w-[calc(100%-2rem)] max-w-md overflow-hidden text-center backdrop:bg-black/70" style={{ color: "var(--text)" }}>
      {Array.from({ length: 24 }, (_, i) => (
        <motion.i aria-hidden key={i} className="pointer-events-none absolute left-1/2 top-1/3 size-2 rounded-sm" style={{ background: `hsl(${i * 47} 85% 65%)` }}
          initial={{ x: 0, y: 0, opacity: 1 }} animate={{ x: Math.cos(i) * (90 + (i % 5) * 25), y: Math.sin(i) * (70 + (i % 4) * 30), opacity: 0, rotate: 360 }} transition={{ duration: 1.4 }} />
      ))}
      <p className="text-sm opacity-70">THE WINNER IS...</p>
      <motion.h2 id="winner" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring" }} className="my-6 break-words text-4xl font-bold">{winner}</motion.h2>
      <div className="grid grid-cols-2 gap-2">
        <button className="btn primary" onClick={onAgain}>{quick ? "Decide Again" : "Spin Again"}</button>
        <button className="btn" onClick={copy}>{copied}</button>
        <button className="btn" disabled={!canRemove} onClick={onRemove}>Remove Winner</button>
        <button className="btn" onClick={onClose}>Keep Winner</button>
      </div>
    </dialog>
  );
}
