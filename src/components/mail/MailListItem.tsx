"use client";

import React from "react";
import { Star, Paperclip } from "lucide-react";
import { GmailMessage } from "@/types/mail";
import { formatDistanceToNow, format } from "date-fns";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface MailListItemProps {
  email: GmailMessage;
  onClick: () => void;
  onStarToggle: (e: React.MouseEvent) => void;
}

export function MailListItem({ email, onClick, onStarToggle }: MailListItemProps) {
  const formattedDate = () => {
    const d = new Date(email.date);
    const now = new Date();
    // If it was today, format as "9:30 AM", otherwise format as "MMM d"
    if (d.toDateString() === now.toDateString()) {
      return format(d, "h:mm a");
    }
    return format(d, "MMM d");
  };

  return (
    <div
      onClick={onClick}
      className={`group relative flex items-start gap-4 p-4 border-b border-zinc-900 bg-zinc-950/20 hover:bg-zinc-900/30 transition-all duration-150 cursor-pointer ${
        email.isUnread ? "text-zinc-50 font-medium" : "text-zinc-400 font-normal"
      }`}
    >
      {/* Unread indicator */}
      {email.isUnread && (
        <div className="absolute left-1.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-sm shadow-indigo-500/50" />
      )}

      {/* Avatar */}
      <Avatar className="w-9 h-9 border border-zinc-800 shrink-0">
        <AvatarFallback className="bg-zinc-800 text-zinc-300 font-semibold text-xs select-none">
          {email.from.name ? email.from.name[0].toUpperCase() : email.from.email[0].toUpperCase()}
        </AvatarFallback>
      </Avatar>

      {/* Content */}
      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-baseline justify-between gap-4">
          <span className={`text-sm truncate ${email.isUnread ? "text-zinc-200" : "text-zinc-400"}`}>
            {email.from.name || email.from.email}
          </span>
          <span className="text-xs text-zinc-500 shrink-0 font-mono">
            {formattedDate()}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className={`text-sm truncate ${email.isUnread ? "text-zinc-100 font-medium" : "text-zinc-350"}`}>
            {email.subject}
          </span>
          {email.attachments && email.attachments.length > 0 && (
            <Paperclip className="w-3 h-3 text-zinc-500 shrink-0" />
          )}
        </div>

        <p className="text-xs text-zinc-500 truncate pr-6 leading-relaxed">
          {email.snippet}
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center self-center shrink-0 ml-2" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={onStarToggle}
          className={`p-1.5 rounded-lg transition-colors hover:bg-zinc-800 ${
            email.isStarred ? "text-amber-400" : "text-zinc-600 hover:text-zinc-400"
          }`}
          title={email.isStarred ? "Unstar" : "Star"}
        >
          <Star className="w-4 h-4 fill-current" />
        </button>
      </div>
    </div>
  );
}
