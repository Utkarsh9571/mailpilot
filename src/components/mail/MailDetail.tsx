"use client";

import React from "react";
import { useMailStore } from "@/store/mailStore";
import { useAssistantStore } from "@/store/assistantStore";
import { replyToEmail } from "@/actions/replyToEmail";
import { archiveEmail } from "@/actions/archiveEmail";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Reply,
  Archive,
  Star,
  Download,
  Paperclip,
  Clock,
  ArrowLeft,
} from "lucide-react";

export function MailDetail() {
  const { selectedEmail, setSelectedEmail } = useMailStore();

  const handleBack = () => {
    setSelectedEmail(null);
  };

  if (!selectedEmail) {
    return (
      <div className="hidden md:flex flex-1 flex-col items-center justify-center text-zinc-500 bg-zinc-950/5 select-none">
        <div className="w-16 h-16 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-650 shadow-inner mb-4 relative overflow-hidden">
          <div className="absolute inset-0 bg-linear-to-tr from-indigo-500/5 to-violet-500/5" />
          ✉️
        </div>
        <div className="text-center max-w-sm px-6">
          <p className="text-sm font-semibold text-zinc-350 tracking-wide">No Message Selected</p>
          <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
            Click on any email in the list or ask the AI Assistant:
            <br />
            <span className="text-indigo-400 font-medium italic block mt-1.5 font-mono select-all">
              &quot;Open the latest email from Sarah&quot;
            </span>
          </p>
        </div>
      </div>
    );
  }

  const handleReplyClick = () => {
    replyToEmail({});
  };

  const handleArchiveClick = async () => {
    await archiveEmail({});
  };

  const initials = selectedEmail.from.name
    ? selectedEmail.from.name[0].toUpperCase()
    : selectedEmail.from.email[0].toUpperCase();

  const formattedDate = new Date(selectedEmail.date).toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="fixed inset-0 z-40 md:static md:z-auto flex-1 flex flex-col min-w-0 bg-zinc-950 md:bg-zinc-950/20 backdrop-blur-sm overflow-hidden h-full">
      {/* Top Toolbar */}
      <div className="h-16 px-4 md:px-6 border-b border-zinc-800 flex items-center justify-between shrink-0 bg-zinc-950/10">
        <div className="flex items-center gap-2">
          {/* Mobile back button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className="md:hidden h-9 w-9 p-0 text-zinc-400 hover:text-white rounded-lg"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleReplyClick}
            className="h-9 text-xs gap-1.5 rounded-lg border-zinc-800 hover:bg-zinc-900 text-zinc-350"
          >
            <Reply className="w-3.5 h-3.5" />
            Reply
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleArchiveClick}
            className="h-9 text-xs gap-1.5 rounded-lg border-zinc-800 hover:bg-zinc-900 text-zinc-350"
          >
            <Archive className="w-3.5 h-3.5" />
            Archive
          </Button>
        </div>

        <div className="flex items-center gap-2 text-zinc-500">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span className="text-[11px] font-mono">{formattedDate}</span>
        </div>
      </div>

      {/* Detail Area */}
      <div className="flex-1 overflow-y-auto p-8 space-y-6">
        {/* Subject Header */}
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-xl font-bold tracking-tight text-white leading-relaxed select-all">
            {selectedEmail.subject}
          </h2>
          {selectedEmail.isStarred && (
            <Star className="w-5 h-5 fill-amber-400 text-amber-400 shrink-0 select-none" />
          )}
        </div>

        {/* Sender details Card */}
        <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
          <div className="flex items-center gap-3">
            <Avatar className="w-10 h-10 border border-zinc-800 shadow-sm select-none">
              <AvatarFallback className="bg-zinc-850 text-zinc-200 text-sm font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="text-sm font-semibold text-zinc-100 flex items-center gap-1.5">
                <span className="select-all">{selectedEmail.from.name || selectedEmail.from.email}</span>
                {selectedEmail.from.name && (
                  <span className="text-xs font-normal text-zinc-500 font-mono select-all">
                    &lt;{selectedEmail.from.email}&gt;
                  </span>
                )}
              </div>
              <div className="text-xs text-zinc-500 mt-0.5 select-all">
                To: {selectedEmail.to.map((t) => t.name || t.email).join(", ")}
                {selectedEmail.cc.length > 0 && ` | Cc: ${selectedEmail.cc.map((c) => c.name || c.email).join(", ")}`}
              </div>
            </div>
          </div>
        </div>

        {/* Email Content Frame */}
        <div className="prose prose-invert max-w-none text-zinc-300 leading-relaxed text-sm font-sans">
          {selectedEmail.body?.html ? (
            <div
              className="select-all space-y-4"
              dangerouslySetInnerHTML={{ __html: selectedEmail.body.html }}
            />
          ) : (
            <pre className="whitespace-pre-wrap font-sans select-all leading-relaxed">
              {selectedEmail.body?.text}
            </pre>
          )}
        </div>

        {/* Attachments Section */}
        {selectedEmail.attachments.length > 0 && (
          <div className="border-t border-zinc-900 pt-6 mt-8 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono text-zinc-500 select-none">
              <Paperclip className="w-3.5 h-3.5" />
              <span>Attachments ({selectedEmail.attachments.length})</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {selectedEmail.attachments.map((file) => {
                const sizeKb = Math.round(file.size / 1024);
                return (
                  <div
                    key={file.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-zinc-800 bg-zinc-900/40 hover:bg-zinc-900/60 transition-colors select-none"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-8 h-8 rounded bg-zinc-800 flex items-center justify-center text-xs shrink-0 text-zinc-500 font-mono">
                        {file.filename.split(".").pop()?.toUpperCase() || "BIN"}
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-medium text-zinc-250 truncate block max-w-45">
                          {file.filename}
                        </span>
                        <span className="text-[10px] text-zinc-550 block font-mono">
                          {sizeKb} KB
                        </span>
                      </div>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="w-7 h-7 text-zinc-500 hover:text-zinc-300 rounded-lg hover:bg-zinc-850"
                      title="Download (Mocked)"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
