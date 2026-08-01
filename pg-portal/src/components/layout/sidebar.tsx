"use client";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Building2,
  Users,
  CreditCard,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  BedDouble,
} from "lucide-react";
import { cn, getInitials } from "@/lib/utils";
import { signOut } from "next-auth/react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  // Future items from later phases will slot in here
}

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Properties", href: "/properties", icon: Building2 },
  { label: "Tenants", href: "/tenants", icon: Users },
  { label: "Payments", href: "/payments", icon: CreditCard },
  // Phase 2+ items will be added here: Analytics, Invoices, Expenses
  // Phase 3+ items: Documents, Notifications
  { label: "Settings", href: "/settings", icon: Settings },
];

interface SidebarProps {
  user: { name?: string | null; email?: string | null; role?: string };
}

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 240 }}
      transition={{ duration: 0.25, ease: "easeInOut" }}
      className="relative flex h-screen flex-col border-r border-[#E5E7EB] bg-white dark:bg-gray-950 dark:border-gray-800 overflow-hidden shrink-0"
      aria-label="Main navigation"
    >
      {/* Logo */}
      <div className="flex h-16 items-center px-4 border-b border-[#E5E7EB] dark:border-gray-800">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EF4444] shadow-sm">
            <BedDouble className="h-4 w-4 text-white" />
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.15 }}
                className="min-w-0"
              >
                <p className="text-sm font-bold text-[#111827] dark:text-white truncate">PG Portal</p>
                <p className="text-[10px] text-[#6B7280] truncate">Payment Management</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-2" role="navigation">
        <ul className="space-y-1" role="list">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150",
                    isActive
                      ? "bg-[#FEF2F2] text-[#EF4444] dark:bg-[#EF4444]/10"
                      : "text-[#6B7280] hover:bg-[#F9FAFB] hover:text-[#111827] dark:text-gray-400 dark:hover:bg-gray-900 dark:hover:text-gray-100"
                  )}
                  title={collapsed ? item.label : undefined}
                  aria-current={isActive ? "page" : undefined}
                >
                  <item.icon
                    className={cn(
                      "h-5 w-5 shrink-0 transition-colors",
                      isActive ? "text-[#EF4444]" : "text-[#9CA3AF] group-hover:text-[#6B7280]"
                    )}
                    aria-hidden="true"
                  />
                  <AnimatePresence>
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.1 }}
                        className="truncate"
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User + Logout */}
      <div className="border-t border-[#E5E7EB] dark:border-gray-800 p-3 space-y-1">
        {/* User info */}
        <div
          className={cn(
            "flex items-center gap-3 rounded-xl px-2 py-2",
            collapsed && "justify-center"
          )}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EF4444]/10 text-[#EF4444] text-xs font-semibold">
            {getInitials(user.name ?? "?")}
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="min-w-0 flex-1"
              >
                <p className="text-xs font-medium text-[#111827] dark:text-white truncate">{user.name}</p>
                <p className="text-[10px] text-[#6B7280] truncate capitalize">{user.role?.toLowerCase()}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Logout */}
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className={cn(
            "group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[#6B7280] hover:bg-[#FEF2F2] hover:text-[#EF4444] transition-colors dark:hover:bg-[#EF4444]/10",
            collapsed && "justify-center"
          )}
          title={collapsed ? "Logout" : undefined}
          aria-label="Sign out"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <AnimatePresence>
            {!collapsed && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                Logout
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 flex h-6 w-6 items-center justify-center rounded-full border border-[#E5E7EB] bg-white shadow-sm hover:bg-[#F9FAFB] dark:bg-gray-900 dark:border-gray-700 dark:hover:bg-gray-800 transition-colors z-10"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? (
          <ChevronRight className="h-3 w-3 text-[#6B7280]" />
        ) : (
          <ChevronLeft className="h-3 w-3 text-[#6B7280]" />
        )}
      </button>
    </motion.aside>
  );
}
