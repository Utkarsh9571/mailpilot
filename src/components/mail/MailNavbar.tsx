"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Inbox, Send, PenSquare, LogIn, LogOut, ShieldAlert, Sparkles } from "lucide-react";
import { useMailStore } from "@/store/mailStore";
import { Button } from "@/components/ui/button";
import { useSession, signIn, signOut } from "next-auth/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function MailNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const { openCompose, emails } = useMailStore();

  const unreadCount = emails.filter(
    (m) => m.labelIds.includes("UNREAD") && m.labelIds.includes("INBOX")
  ).length;

  const navItems = [
    { label: "Inbox", icon: Inbox, href: "/inbox", badge: unreadCount > 0 ? unreadCount : undefined },
    { label: "Sent", icon: Send, href: "/sent" },
  ];

  const handleComposeClick = () => {
    openCompose("new");
    // Ensure we are on inbox/sent page so compose modal is visible overlaying it
    if (pathname === "/") {
      router.push("/inbox");
    }
  };

  const isMockUser = !(session as any)?.accessToken;

  return (
    <aside className="hidden md:flex w-64 border-r border-zinc-800 bg-zinc-950/40 backdrop-blur-md flex-col h-full text-zinc-300">
      {/* Header / Brand */}
      <div className="h-16 border-b border-zinc-800 flex items-center px-6 gap-3">
        <div className="w-8 h-8 rounded-lg bg-linear-to-tr from-indigo-500 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <Sparkles className="w-4 h-4 text-white animate-pulse" />
        </div>
        <div>
          <span className="font-semibold text-white tracking-tight">MailPilot</span>
          <span className="text-xs block text-zinc-500 font-mono">v1.0.0</span>
        </div>
      </div>

      {/* Action / Compose */}
      <div className="p-4">
        <Button
          onClick={handleComposeClick}
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/10 transition-all duration-200 gap-2 font-medium"
        >
          <PenSquare className="w-4 h-4" />
          Compose
        </Button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? "bg-zinc-800 text-white shadow-inner"
                  : "hover:bg-zinc-900/50 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon
                  className={`w-4 h-4 transition-transform duration-200 group-hover:scale-110 ${
                    isActive ? "text-indigo-400" : "text-zinc-500"
                  }`}
                />
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && (
                <span className="px-2 py-0.5 text-xs font-mono font-bold bg-indigo-500/20 text-indigo-400 rounded-full">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* User / Auth Details Footer */}
      <div className="p-4 border-t border-zinc-800 bg-zinc-950/20">
        {session?.user ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <Avatar className="w-9 h-9 border border-zinc-800">
                <AvatarImage src={session.user.image || ""} alt={session.user.name || "User"} />
                <AvatarFallback className="bg-indigo-950 text-indigo-200 font-bold">
                  {session.user.name?.[0] || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <span className="text-sm font-medium text-zinc-200 truncate block">
                  {session.user.name}
                </span>
                <span className="text-xs text-zinc-500 truncate block">
                  {session.user.email}
                </span>
              </div>
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger className="flex h-8 w-8 items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg cursor-pointer transition-colors outline-none">
                <span className="sr-only">Open menu</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-zinc-900 border-zinc-800 text-zinc-300">
                <DropdownMenuLabel className="text-zinc-400">Account Settings</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-zinc-800" />
                {isMockUser && (
                  <div className="px-2 py-1.5 text-xs text-amber-500/90 bg-amber-500/15 rounded-md mx-1 mb-1 flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                    <span>Running in Mock Mode</span>
                  </div>
                )}
                <DropdownMenuItem onClick={() => signOut()} className="text-rose-400 focus:text-rose-300 focus:bg-rose-500/10 cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Sign Out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : (
          <Button
            onClick={() => signIn()}
            className="w-full border border-zinc-700 bg-zinc-900 hover:bg-zinc-850 hover:text-white text-zinc-300 transition-colors gap-2"
          >
            <LogIn className="w-4 h-4" />
            Connect Account
          </Button>
        )}
      </div>
    </aside>
  );
}
