"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { Dices, History, Bookmark, Settings, Info } from "lucide-react";
import { useStored } from "@/lib/store";

const links = [["/", "Decide", Dices], ["/saved", "Saved", Bookmark], ["/history", "History", History], ["/settings", "Settings", Settings], ["/about", "About", Info]] as const;

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const theme = useStored("dfm_theme");
  const { reduced } = useStored("dfm_settings");
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  return (
    <MotionConfig reducedMotion={reduced ? "always" : "user"}>
      <nav aria-label="Main" className="mx-auto flex max-w-6xl justify-between gap-1 px-2 py-3 sm:justify-start sm:gap-3 sm:px-6">
        {links.map(([href, label, Icon]) => (
          <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className={`btn flex-col !gap-0 !px-2 text-xs sm:flex-row sm:!gap-2 sm:!px-4 sm:text-sm ${path === href ? "primary" : "border-transparent"}`}>
            <Icon size={16} aria-hidden />{label}
          </Link>
        ))}
      </nav>
      <main className="mx-auto max-w-6xl px-4 pb-16 pt-4 sm:px-6">{children}</main>
    </MotionConfig>
  );
}
