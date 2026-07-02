"use client";

import React, { useState, useEffect } from "react";
import { useMailStore } from "@/store/mailStore";
import { Search, Star, Paperclip, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { GmailMessage } from "@/types/mail";

export function MailList() {
  const {
    emails,
    selectedEmail,
    setSelectedEmail,
    isLoading,
    currentView,
    searchQuery,
    setSearchQuery,
    setEmails,
    setLoading,
  } = useMailStore();

  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [prevSearchQuery, setPrevSearchQuery] = useState(searchQuery);

  if (searchQuery !== prevSearchQuery) {
    setPrevSearchQuery(searchQuery);
    setLocalSearch(searchQuery);
  }

  // Debounced search effect
  useEffect(() => {
    const handler = setTimeout(async () => {
      if (localSearch !== searchQuery) {
        setSearchQuery(localSearch);
        setLoading(true);
        try {
          const params = new URLSearchParams();
          params.append("label", currentView.toUpperCase());
          if (localSearch) {
            params.append("q", localSearch);
          }
          const res = await fetch(`/api/gmail/messages?${params.toString()}`);
          if (res.ok) {
            const data = await res.json();
            setEmails(data);
          }
        } catch (error) {
          console.error("Search fetch error:", error);
        } finally {
          setLoading(false);
        }
      }
    }, 400);

    return () => clearTimeout(handler);
  }, [localSearch, currentView, searchQuery, setEmails, setLoading, setSearchQuery]);

  const formatRelativeTime = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHours / 24);

      if (diffMins < 1) return "Just now";
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays === 1) return "Yesterday";
      if (diffDays < 7) return `${diffDays}d ago`;
      return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    } catch {
      return "";
    }
  };

  const handleEmailClick = async (email: GmailMessage) => {
    setSelectedEmail(email);
    // Mark as read immediately on client
    if (email.isUnread) {
      email.isUnread = false;
      email.labelIds = email.labelIds.filter((l: string) => l !== "UNREAD");
      
      // Update store state
      setEmails(emails.map((e) => (e.id === email.id ? email : e)));

      // Sync read state with server
      try {
        await fetch(`/api/gmail/messages/${email.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ removeLabelIds: ["UNREAD"] }),
        });
      } catch (err) {
        console.error("Failed to update unread status:", err);
      }
    }
  };

  return (
    <div className="flex flex-col flex-1 min-w-0 min-h-0 overflow-hidden border-r border-zinc-800 bg-zinc-950/10">
      {/* Search Header */}
      <div className="h-16 px-4 border-b border-zinc-800 flex items-center justify-between gap-3 bg-zinc-950/20 backdrop-blur select-none">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-zinc-500" />
          <Input
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder={`Search ${currentView}...`}
            className="pl-10 bg-zinc-900/60 border-zinc-800 text-zinc-150 placeholder:text-zinc-500 focus-visible:ring-1 focus-visible:ring-indigo-500 focus-visible:ring-offset-0 rounded-lg h-9 text-sm"
          />
        </div>
      </div>

      {/* Email Stream */}
      <div className="flex-1 overflow-y-auto min-h-0 divide-y divide-zinc-900 bg-zinc-950/5">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-zinc-500 gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
            <span className="text-xs font-medium">Syncing mailbox...</span>
          </div>
        ) : emails.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-zinc-500 gap-3">
            <div className="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center text-zinc-650">
              📬
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold text-zinc-405">No emails found</p>
              <p className="text-xs text-zinc-600 mt-0.5">Try clearing filters or search query</p>
            </div>
          </div>
        ) : (
          emails.map((email) => {
            const isSelected = selectedEmail?.id === email.id;
            return (
              <div
                key={email.id}
                onClick={() => handleEmailClick(email)}
                className={`flex flex-col p-4 cursor-pointer relative transition-all duration-205 border-l-2 ${
                  isSelected
                    ? "bg-zinc-900/65 border-indigo-500"
                    : email.isUnread
                    ? "bg-zinc-950/30 border-transparent hover:bg-zinc-900/30"
                    : "border-transparent hover:bg-zinc-900/15"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-sm truncate ${
                      email.isUnread ? "font-bold text-zinc-100" : "font-medium text-zinc-400"
                    }`}
                  >
                    {email.from.name || email.from.email}
                  </span>
                  <span className="text-[11px] font-mono text-zinc-500 shrink-0">
                    {formatRelativeTime(email.date)}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 mt-1 select-none">
                  {email.isStarred && <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />}
                  <span
                    className={`text-xs truncate ${
                      email.isUnread ? "font-semibold text-zinc-200" : "text-zinc-450"
                    }`}
                  >
                    {email.subject}
                  </span>
                </div>

                <p className="text-[11px] text-zinc-500 truncate line-clamp-1 mt-1 font-sans leading-relaxed">
                  {email.snippet}
                </p>

                <div className="flex items-center gap-2 mt-2 select-none">
                  {email.attachments.length > 0 && (
                    <span className="flex items-center text-[10px] text-zinc-500 font-mono gap-0.5 border border-zinc-800 rounded bg-zinc-900/80 px-1 py-0.2 shrink-0">
                      <Paperclip className="w-3 h-3 text-zinc-550" />
                      {email.attachments.length}
                    </span>
                  )}
                  {email.isUnread && (
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-md shadow-indigo-500/20 shrink-0" />
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
