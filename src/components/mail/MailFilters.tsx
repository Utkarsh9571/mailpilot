"use client";

import React from "react";
import { useMailStore } from "@/store/mailStore";
import { Button } from "@/components/ui/button";
import { X, MailOpen, Mail, Paperclip } from "lucide-react";

export function MailFilters() {
  const { filters, setFilters, clearFilters, emails, isLoading } = useMailStore();

  const handleToggleUnread = () => {
    if (filters.isUnread === undefined) {
      setFilters({ isUnread: true });
    } else if (filters.isUnread === true) {
      setFilters({ isUnread: false });
    } else {
      // Clear unread filter
      const rest = { ...filters };
      delete rest.isUnread;
      setFilters(rest);
    }
  };

  const handleToggleAttachment = () => {
    setFilters({ hasAttachment: !filters.hasAttachment });
  };

  const hasActiveFilters = Object.keys(filters).length > 0;

  const getUnreadStatusText = () => {
    if (filters.isUnread === true) return "Unread Only";
    if (filters.isUnread === false) return "Read Only";
    return "All Messages";
  };

  return (
    <div className="flex items-center justify-between p-3 border-b border-zinc-800 bg-zinc-950/20 backdrop-blur gap-2 flex-wrap">
      <div className="flex items-center gap-2">
        <Button
          variant={filters.isUnread !== undefined ? "secondary" : "outline"}
          size="sm"
          onClick={handleToggleUnread}
          className={`h-8 text-xs gap-1.5 rounded-lg border-zinc-800 ${
            filters.isUnread !== undefined ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20 hover:bg-indigo-500/15" : "text-zinc-400"
          }`}
        >
          {filters.isUnread === true ? (
            <Mail className="w-3.5 h-3.5" />
          ) : (
            <MailOpen className="w-3.5 h-3.5" />
          )}
          {getUnreadStatusText()}
        </Button>

        <Button
          variant={filters.hasAttachment ? "secondary" : "outline"}
          size="sm"
          onClick={handleToggleAttachment}
          className={`h-8 text-xs gap-1.5 rounded-lg border-zinc-800 ${
            filters.hasAttachment ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20 hover:bg-indigo-500/15" : "text-zinc-400"
          }`}
        >
          <Paperclip className="w-3.5 h-3.5" />
          Has Attachments
        </Button>
      </div>

      <div className="flex items-center gap-2">
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-8 text-xs text-zinc-500 hover:text-zinc-300 gap-1 rounded-lg px-2"
          >
            <X className="w-3.5 h-3.5" />
            Clear Filters
          </Button>
        )}
        <span className="text-xs text-zinc-500 font-mono select-none">
          {isLoading ? "Syncing..." : `${emails.length} items`}
        </span>
      </div>
    </div>
  );
}
