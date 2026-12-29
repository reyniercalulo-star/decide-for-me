"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { animate, useMotionValue, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUp, Pencil, Trash2 } from "lucide-react";
import Wheel from "@/components/Wheel";
import Result from "@/components/Result";
import { HISTORY_MAX, MIN, PRESETS, type Method, type Settings, randomIndex, targetRotation, uid, validate } from "@/lib/core";
import { read, useStored, write } from "@/lib/store";

function beep(freq: number) {
  try {
    const c = new AudioContext(), o = c.createOscillator(), g = c.createGain();
    o.frequency.value = freq; g.gain.value = 0.08;
    o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + 0.18);
    o.onended = () => void c.close();
  } catch {}
}

export default function Home() {
  const settings = useStored("dfm_settings");
  const history = useStored("dfm_decision_history");
  const lists = useStored("dfm_saved_lists");
  const { draft: options, category } = settings;
  const [text, setText] = useState("");
  const [edit, setEdit] = useState<{ i: number; text: string } | null>(null);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [picked, setPicked] = useState<Method | null>(null);
  const [busy, setBusy] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const rotation = useMotionValue(0);
  const system = useReducedMotion();
  const running = useRef<{ stop: () => void } | null>(null);
  useEffect(() => () => running.current?.stop(), []);
  const mode = picked ?? settings.method;
  const ready = options.length >= MIN && !busy;

  const update = (patch: Partial<Settings>) => write("dfm_settings", { ...read("dfm_settings"), ...patch });
  const setOptions = (draft: string[]) => { update({ draft }); setEdit(null); setMessage(""); };

  function add(e: React.FormEvent) {
    e.preventDefault();
    const error = validate(text, options);
    if (error) return setMessage(error);
    setOptions([...options, text.trim()]); setText("");
  }
  function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!edit) return;
    const error = validate(edit.text, options, edit.i);
    if (error) return setMessage(error);
    setOptions(options.map((o, i) => (i === edit.i ? edit.text.trim() : o)));
  }
  const move = (i: number, d: number) => {
    const next = [...options];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    setOptions(next);
  };
  function decide() {
    if (!ready) return;
    const snapshot = [...options], i = randomIndex(snapshot.length);
    const still = settings.reduced || system;
    setWinner(null); setBusy(true);
    const finish = () => {
      setBusy(false); setWinner(snapshot[i]);
      if (settings.sound) beep(880);
      write("dfm_decision_history", [{ id: uid(), winner: snapshot[i], options: snapshot, method: mode, category, time: Date.now() }, ...read("dfm_decision_history")].slice(0, HISTORY_MAX));
    };
    if (settings.sound) beep(440);
    if (mode === "quick") {
      const t = setTimeout(finish, still ? 0 : 500);
      running.current = { stop: () => clearTimeout(t) };
    } else {
      const target = targetRotation(rotation.get(), i, snapshot.length, Math.random() * 0.7 - 0.35);
      running.current = animate(rotation, target, { duration: still ? 0 : 5, ease: [0.12, 0.65, 0.08, 1], onComplete: finish });
    }
  }
  function save() {
    const n = name.trim();
    if (!n || options.length < MIN) return setMessage("Name the list and add at least 2 options.");
    if (lists.some((l) => l.name.toLowerCase() === n.toLowerCase())) return setMessage("You already have a list with that name.");
    write("dfm_saved_lists", [...lists, { id: uid(), name: n, options }]);
    setName(""); setMessage(`Saved “${n}”.`);
  }

  return (
    <>
      <header className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">Can’t decide? Leave it to chance.</h1>
        <p className="mt-3 opacity-70">Add your options and let fate decide.</p>
      </header>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-4" aria-label="Decide">
          <div className="flex gap-2">
            {(["wheel", "quick"] as const).map((m) => (
              <button key={m} disabled={busy} aria-pressed={mode === m} onClick={() => setPicked(m)} className={`btn flex-1 ${mode === m ? "primary" : ""}`}>{m === "wheel" ? "Wheel" : "Quick Pick"}</button>
            ))}
          </div>
          {mode === "wheel" ? <Wheel options={options} rotation={rotation} /> : <div className="card grid min-h-56 place-items-center text-2xl">{busy ? "Picking…" : "Ready when you are"}</div>}
          <button className="btn primary w-full text-base" disabled={!ready} onClick={decide}>{mode === "wheel" ? (busy ? "Spinning…" : "Spin the wheel") : "Pick now"}</button>
        </section>

        <section className="card min-w-0" aria-label="Options">
          <fieldset disabled={busy} className="min-w-0 space-y-3">
            <div className="flex flex-wrap gap-2">
              {Object.keys(PRESETS).map((k) => (
                <button key={k} className={`btn ${category === k ? "border-violet-500" : ""}`} onClick={() => { update({ category: k, draft: settings.presets[k] ?? PRESETS[k] }); setEdit(null); }}>{k}</button>
              ))}
            </div>
            <form onSubmit={add} className="flex gap-2">
              <input className="field" value={text} maxLength={60} onChange={(e) => setText(e.target.value)} placeholder="Add an option" aria-label="New option" />
              <button className="btn primary">Add</button>
            </form>
            <p role="status" className="text-sm text-violet-500">{message}</p>
            {!options.length && <p className="opacity-70">Add two options, or start from a category above.</p>}
            <ul className="max-h-80 space-y-1 overflow-y-auto p-1">
              {options.map((o, i) => (
                <li key={o} className="flex items-center gap-1">
                  {edit?.i === i ? (
                    <form onSubmit={saveEdit} className="flex flex-1 gap-1">
                      <input autoFocus className="field" maxLength={60} aria-label={`Edit ${o}`} value={edit.text} onChange={(e) => setEdit({ i, text: e.target.value })} onKeyDown={(e) => e.key === "Escape" && setEdit(null)} />
                      <button className="btn">Save</button>
                    </form>
                  ) : (
                    <>
                      <span className="min-w-0 flex-1 break-words">{o}</span>
                      <button className="btn !px-0" aria-label={`Move ${o} up`} disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={15} /></button>
                      <button className="btn !px-0" aria-label={`Move ${o} down`} disabled={i === options.length - 1} onClick={() => move(i, 1)}><ArrowDown size={15} /></button>
                      <button className="btn !px-0" aria-label={`Edit ${o}`} onClick={() => setEdit({ i, text: o })}><Pencil size={15} /></button>
                      <button className="btn !px-0" aria-label={`Remove ${o}`} onClick={() => setOptions(options.filter((_, x) => x !== i))}><Trash2 size={15} /></button>
                    </>
                  )}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2">
              <button className="btn" disabled={!options.length} onClick={() => { update({ category: "Custom" }); setOptions([]); }}>Clear all</button>
              {category in PRESETS && <button className="btn" disabled={options.length < MIN} onClick={() => { update({ presets: { ...settings.presets, [category]: options } }); setMessage(`Updated the ${category} preset.`); }}>Save as {category} preset</button>}
              {settings.presets[category] && <button className="btn" onClick={() => { const presets = { ...settings.presets }; delete presets[category]; update({ presets, draft: PRESETS[category] }); }}>Restore preset</button>}
            </div>
            <div className="flex gap-2">
              <input className="field" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && save()} placeholder="List name" aria-label="List name" />
              <button className="btn" onClick={save}>Save list</button>
            </div>
          </fieldset>
        </section>

        <section className="card">
          <h2 className="mb-2 font-semibold">Recent decisions</h2>
          {history.slice(0, 5).map((h) => <p key={h.id} className="break-words py-1">{h.winner} <span className="text-sm opacity-60">{new Date(h.time).toLocaleString()}</span></p>)}
          {!history.length && <p className="opacity-70">Your results will show up here.</p>}
          <Link className="btn mt-3" href="/history">View history</Link>
        </section>
        <section className="card">
          <h2 className="mb-2 font-semibold">Saved lists</h2>
          <div className="flex flex-wrap gap-2">
            {lists.map((l) => <button key={l.id} disabled={busy} className="btn" onClick={() => { update({ category: l.name }); setOptions(l.options); }}>{l.name}</button>)}
          </div>
          {!lists.length && <p className="opacity-70">Save a list to reuse it.</p>}
          <Link className="btn mt-3" href="/saved">Manage lists</Link>
        </section>
      </div>
      {winner && (
        <Result key={history[0]?.id} winner={winner} quick={mode === "quick"} canRemove={options.length > MIN && options.includes(winner)}
          onClose={() => setWinner(null)} onAgain={decide}
          onRemove={() => { setOptions(options.filter((o) => o !== winner)); setWinner(null); }} />
      )}
    </>
  );
}
