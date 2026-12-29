"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { MIN, MAX, type List, clean, uid } from "@/lib/core";
import { read, useStored, write } from "@/lib/store";

export default function Saved() {
  const lists = useStored("dfm_saved_lists");
  const router = useRouter();
  const [form, setForm] = useState<{ id: string; name: string; text: string } | null>(null);
  const [error, setError] = useState("");
  const open = (l?: List) => { setError(""); setForm({ id: l?.id ?? "", name: l?.name ?? "", text: l?.options.join("\n") ?? "" }); };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    const name = form.name.trim(), lines = form.text.split("\n").filter((x) => x.trim()), options = clean(lines);
    if (!name) return setError("Give the list a name.");
    if (lists.some((l) => l.id !== form.id && l.name.toLowerCase() === name.toLowerCase())) return setError("That name is taken.");
    if (options.length !== lines.length || options.length < MIN) return setError(`Use ${MIN}–${MAX} different options, one per line.`);
    const item = { id: form.id || uid(), name, options };
    write("dfm_saved_lists", form.id ? lists.map((l) => (l.id === form.id ? item : l)) : [...lists, item]);
    setForm(null);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Saved lists</h1>
      <button className="btn primary" onClick={() => open()}>Create list</button>
      {form && (
        <form onSubmit={submit} className="card space-y-3">
          <input autoFocus className="field" aria-label="List name" placeholder="List name" maxLength={40} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <textarea className="field py-2" rows={8} aria-label="Options, one per line" placeholder="One option per line" value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} />
          <p role="alert" className="text-sm text-violet-500">{error}</p>
          <button className="btn primary mr-2">Save list</button>
          <button type="button" className="btn" onClick={() => setForm(null)}>Cancel</button>
        </form>
      )}
      {!lists.length && <p className="opacity-70">No lists yet. Create one to get started.</p>}
      {lists.map((l) => (
        <article key={l.id} className="card">
          <h2 className="break-words font-semibold">{l.name}</h2>
          <p className="my-2 break-words opacity-70">{l.options.join(", ")}</p>
          <div className="flex flex-wrap gap-2">
            <button className="btn primary" onClick={() => { write("dfm_settings", { ...read("dfm_settings"), draft: l.options, category: l.name }); router.push("/"); }}>Load</button>
            <button className="btn" onClick={() => open(l)}>Rename or edit</button>
            <button className="btn" onClick={() => confirm(`Delete “${l.name}”?`) && write("dfm_saved_lists", lists.filter((x) => x.id !== l.id))}>Delete</button>
          </div>
        </article>
      ))}
    </div>
  );
}
