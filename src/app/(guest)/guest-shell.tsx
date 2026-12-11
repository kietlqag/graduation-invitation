"use client";

import { usePathname } from "next/navigation";
import { GuestNav } from "./guest-nav";

export function GuestShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const showHeader = pathname === "/invitation" || pathname === "/party" || pathname === "/moments";
  return <>
    {showHeader && <GuestNav />}
    {children}
  </>;
}
