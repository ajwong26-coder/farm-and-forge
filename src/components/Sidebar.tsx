"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Calendar, Users } from "lucide-react";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/schedule", label: "Schedule", icon: Calendar },
  { href: "/athletes", label: "Athletes", icon: Users },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-60 bg-[#1E293B] text-white flex flex-col z-50">
      <div className="px-6 py-6 border-b border-slate-700">
        <div className="text-xl font-bold tracking-tight">Farm &amp; Forge</div>
        <div className="text-xs text-slate-400 mt-0.5 tracking-wide uppercase">
          Academy
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-slate-700/60 text-white"
                  : "text-slate-400 hover:text-white hover:bg-slate-700/30"
              }`}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="px-6 py-4 border-t border-slate-700">
        <span className="text-xs text-slate-500">v1.0</span>
      </div>
    </aside>
  );
}
