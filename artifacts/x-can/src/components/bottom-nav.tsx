import React from "react";
import { Link, useLocation } from "wouter";
import { Home, Search, Briefcase, CheckSquare, Target, Vault, MessageCircle } from "lucide-react";

export function BottomNav() {
  const [location] = useLocation();

  const links = [
    { href: "/", label: "Home", icon: Home },
    { href: "/checklist", label: "Checklist", icon: CheckSquare },
    { href: "/goals", label: "Goals", icon: Target },
    { href: "/coach", label: "Coach", icon: MessageCircle },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-border pb-safe pt-2 px-2 z-50">
      <div className="flex items-center justify-around">
        {links.map((link) => {
          const isActive = location === link.href;
          const Icon = link.icon;
          return (
            <Link key={link.href} href={link.href} className="flex-1">
              <div
                className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl transition-colors ${
                  isActive ? "text-primary" : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                }`}
              >
                <Icon className={`w-6 h-6 mb-1 ${isActive ? "fill-primary/20" : ""}`} />
                <span className="text-[10px] font-medium">{link.label}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
