import React from "react";
import { BottomNav } from "./bottom-nav";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background relative pb-[80px]">
      <main className="flex-1 flex flex-col">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
