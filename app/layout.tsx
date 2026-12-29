import type { Metadata } from "next";
import Shell from "@/components/Shell";
import "@fontsource-variable/inter";
import "./globals.css";

export const metadata: Metadata = { title: "Decide For Me", description: "Add your options and let fate decide." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
