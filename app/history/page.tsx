"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Entry } from "@/lib/core";
import { read, useStored, write } from "@/lib/store";

export default function HistoryPage() {
  const history = useStored("dfm_decision_history");
  const router = useRouter();
  const [q, setQ] = useState("");
  const [method, setMethod] = useState("");
  const [category, setCategory] = useState("");
  const shown = history.filter((h) => (!method || h.method === method) && (!category || h.category === category) && [h.winner, h.category, ...h.options].join(" ").toLowerCase().includes(q.toLowerCase()));
  const repeat = (h: Entry) => {
    write("dfm_settings", { ...read("dfm_settings"), draft: h.options, category: h.category, method: h.method });
    router.push("/");
  };
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Decision history</h1>
      <div className="grid gap-2 sm:grid-cols-3">
        <input className="field" type="search" aria-label="Search history" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="field" aria-label="Method" value={method} onChange={(e) => setMethod(e.target.value)}>
          <option value="">All methods</option><option value="wheel">Wheel</option><option value="quick">Quick Pick</option>
        </select>
        <select className="field" aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {[...new Set(history.map((h) => h.category))].map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <button className="btn" disabled={!history.length} onClick={() => confirm("Clear all history?") && write("dfm_decision_history", [])}>Clear all history</button>
      {!shown.length && <p className="opacity-70">{history.length ? "Nothing matches. Change the search or filters." : "No decisions yet."}</p>}
      {shown.map((h) => (
        <article key={h.id} className="card">
          <h2 className="break-words text-xl font-semibold">{h.winner}</h2>
          <p className="text-sm opacity-60">{h.method === "quick" ? "Quick Pick" : "Wheel"}, {h.category}, {new Date(h.time).toLocaleString()}</p>
          <p className="my-2 break-words opacity-70">{h.options.join(", ")}</p>
          <button className="btn mr-2" onClick={() => repeat(h)}>Repeat</button>
          <button className="btn" onClick={() => write("dfm_decision_history", history.filter((x) => x.id !== h.id))}>Delete</button>
        </article>
      ))}
    </div>
  );
}
