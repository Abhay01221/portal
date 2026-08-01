"use client";
import React, { useState } from "react";
import { Search, Bell, Moon, Sun, ChevronDown, User, LogOut, Settings } from "lucide-react";
import { signOut } from "next-auth/react";
import { useTheme } from "next-themes";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";
import Link from "next/link";

interface NavbarProps {
  user: { name?: string | null; email?: string | null; image?: string | null; role?: string };
}

export function Navbar({ user }: NavbarProps) {
  const { theme, setTheme } = useTheme();
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <header className="flex h-16 items-center gap-4 border-b border-[#E5E7EB] bg-white/80 backdrop-blur-sm px-6 dark:bg-gray-950/80 dark:border-gray-800 sticky top-0 z-30">
      {/* Search */}
      <div className="relative flex-1 max-w-md">
        <Search
          className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]"
          aria-hidden="true"
        />
        <input
          type="search"
          placeholder="Search tenants, rooms, payments..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="h-9 w-full rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] pl-9 pr-4 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#EF4444] focus:border-[#EF4444] focus:bg-white dark:bg-gray-900 dark:border-gray-700 dark:text-gray-100 transition-colors"
          aria-label="Search"
        />
      </div>

      <div className="flex items-center gap-2 ml-auto">
        {/* Theme toggle */}
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="flex h-9 w-9 items-center justify-center rounded-xl text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827] transition-colors dark:hover:bg-gray-800 dark:text-gray-400 dark:hover:text-gray-100"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? (
            <Sun className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        {/* Notification bell — stubbed for Phase 1 */}
        <button
          className="relative flex h-9 w-9 items-center justify-center rounded-xl text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827] transition-colors dark:hover:bg-gray-800 dark:text-gray-400 dark:hover:text-gray-100"
          aria-label="Notifications (coming soon)"
          title="Notifications — Phase 3"
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
          {/* Red dot indicator */}
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#EF4444]" aria-hidden="true" />
        </button>

        {/* Profile menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 hover:bg-[#F3F4F6] transition-colors dark:hover:bg-gray-800"
              aria-label="User menu"
            >
              <Avatar className="h-7 w-7">
                <AvatarImage src={user.image ?? undefined} alt={user.name ?? ""} />
                <AvatarFallback className="text-xs">{getInitials(user.name ?? "?")}</AvatarFallback>
              </Avatar>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-medium text-[#111827] dark:text-gray-100 leading-none">{user.name}</p>
                <p className="text-[10px] text-[#6B7280] dark:text-gray-400 capitalize mt-0.5">{user.role?.toLowerCase()}</p>
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-[#9CA3AF]" aria-hidden="true" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel>
              <p className="font-medium">{user.name}</p>
              <p className="text-xs text-[#6B7280] font-normal">{user.email}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/settings/profile">
                <User className="h-4 w-4" />
                Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/settings">
                <Settings className="h-4 w-4" />
                Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-[#EF4444] focus:text-[#EF4444] focus:bg-[#FEF2F2]"
              onClick={() => signOut({ callbackUrl: "/login" })}
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
