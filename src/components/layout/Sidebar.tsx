"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Target, 
  BookOpen, 
  Calendar, 
  LineChart, 
  CheckSquare, 
  Briefcase 
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Today", href: "/today", icon: Calendar },
  { name: "Goals", href: "/goals", icon: Target },
  { name: "Skills", href: "/skills", icon: BookOpen },
  { name: "Projects", href: "/projects", icon: Briefcase },
  { name: "Reviews", href: "/reviews", icon: CheckSquare },
  { name: "Analytics", href: "/analytics", icon: LineChart },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 flex-col border-r bg-background md:flex sticky top-0 h-screen">
      <div className="flex h-16 items-center border-b px-6">
        <Link href="/dashboard" className="flex items-center gap-2 font-bold tracking-tight">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Target className="h-5 w-5" />
          </div>
          <span>SkillDash</span>
        </Link>
      </div>
      <nav className="flex-1 space-y-1 p-4">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-all",
                isActive 
                  ? "bg-primary text-primary-foreground shadow-sm" 
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon className={cn(
                "h-5 w-5 transition-transform duration-200", 
                isActive ? "" : "group-hover:scale-110"
              )} />
              {item.name}
            </Link>
          );
        })}
      </nav>
      <div className="border-t p-4">
        <div className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium">
          <div className="h-8 w-8 rounded-full bg-muted overflow-hidden">
            {/* Avatar placeholder */}
            <img src="https://api.dicebear.com/7.x/notionists/svg?seed=Omkar" alt="User Avatar" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium">Omkar</span>
            <span className="text-xs text-muted-foreground">Pro Plan</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
