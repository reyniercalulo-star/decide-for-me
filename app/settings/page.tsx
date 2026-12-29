"use client";
import type { Method } from "@/lib/core";
import { resetAll, useStored, write } from "@/lib/store";

export default function SettingsPage() {
  const s = useStored("dfm_settings");
  const theme = useStored("dfm_theme");
  const row = "flex min-h-11 items-center justify-between gap-3";
  return (
    <div className="max-w-xl space-y-4">
      <h1 className="text-3xl font-bold">Settings</h1>
      <div className="card space-y-3">
        <label className={row}>Light theme<input type="checkbox" className="size-6 accent-violet-600" checked={theme === "light"} onChange={(e) => write("dfm_theme", e.target.checked ? "light" : "dark")} /></label>
        <label className={row}>Sound effects<input type="checkbox" className="size-6 accent-violet-600" checked={s.sound} onChange={(e) => write("dfm_settings", { ...s, sound: e.target.checked })} /></label>
        <label className={row}>Reduced motion<input type="checkbox" className="size-6 accent-violet-600" checked={s.reduced} onChange={(e) => write("dfm_settings", { ...s, reduced: e.target.checked })} /></label>
        <label className={row}>Default method
          <select className="field !w-40" value={s.method} onChange={(e) => write("dfm_settings", { ...s, method: e.target.value as Method })}>
            <option value="wheel">Wheel</option><option value="quick">Quick Pick</option>
          </select>
        </label>
      </div>
      <button className="btn mr-2" onClick={() => confirm("Clear all history?") && write("dfm_decision_history", [])}>Clear history</button>
      <button className="btn" onClick={() => confirm("Delete all lists, history and settings?") && resetAll()}>Reset application data</button>
    </div>
  );
}
