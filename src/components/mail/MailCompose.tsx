"use client";

import React from "react";
import { X, Send, Trash2, Paperclip } from "lucide-react";
import { useMailStore } from "@/store/mailStore";
import { useAssistantStore } from "@/store/assistantStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export function MailCompose() {
  const { composeState, closeCompose, updateComposeFields, setSending, setEmails, currentView } =
    useMailStore();
  const { logAction } = useAssistantStore();

  if (!composeState.isOpen) return null;

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!composeState.to) {
      toast.error("Recipient address is required");
      return;
    }

    setSending(true);
    const loadingToast = toast.loading("Sending email...");

    try {
      const response = await fetch("/api/gmail/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: composeState.to,
          cc: composeState.cc,
          subject: composeState.subject || "(No Subject)",
          body: composeState.body,
          inReplyTo: composeState.inReplyTo,
          threadId: composeState.threadId,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to send message");
      }

      toast.dismiss(loadingToast);
      toast.success("Email sent successfully!");
      
      logAction({
        action: "send_email",
        payload: { to: composeState.to, subject: composeState.subject },
        result: "success",
        message: "Email sent successfully",
      });

      // Refetch emails list to include newly created items (especially mock replies!)
      const listRes = await fetch(`/api/gmail/messages?label=${currentView.toUpperCase()}`);
      if (listRes.ok) {
        const data = await listRes.json();
        setEmails(data);
      }

      closeCompose();
    } catch (error: unknown) {
      toast.dismiss(loadingToast);
      toast.error((error as Error).message || "Failed to send email");
      setSending(false);
    }
  };

  const handleDiscard = () => {
    closeCompose();
    toast.info("Draft discarded");
  };

  const getTitle = () => {
    switch (composeState.mode) {
      case "reply":
        return `Reply: ${composeState.subject}`;
      case "forward":
        return `Forward: ${composeState.subject}`;
      default:
        return "New Message";
    }
  };

  return (
    <div className="fixed bottom-0 right-80 w-137.5 h-125 rounded-t-xl bg-zinc-900 border-x border-t border-zinc-800 shadow-2xl flex flex-col z-50 transition-all duration-300 animate-in slide-in-from-bottom-12">
      {/* Compose Header */}
      <div className="h-12 bg-zinc-950 px-4 rounded-t-xl border-b border-zinc-800 flex items-center justify-between text-zinc-100 select-none">
        <span className="text-sm font-semibold tracking-wide flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
          {getTitle()}
        </span>
        <div className="flex items-center gap-1">
          <Button
            size="icon"
            variant="ghost"
            className="w-8 h-8 text-zinc-400 hover:text-white rounded-lg"
            onClick={handleDiscard}
            title="Discard"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="w-8 h-8 text-zinc-400 hover:text-white rounded-lg"
            onClick={closeCompose}
            title="Close"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Editor Form */}
      <form onSubmit={handleSend} className="flex-1 flex flex-col p-4 space-y-3 bg-zinc-900 overflow-y-auto">
        <div className="flex items-center border-b border-zinc-800 pb-1.5 gap-2">
          <span className="text-xs text-zinc-500 w-8 font-mono select-none">To:</span>
          <Input
            type="email"
            value={composeState.to}
            onChange={(e) => updateComposeFields({ to: e.target.value })}
            placeholder="recipient@example.com"
            disabled={composeState.isSending}
            required
            className="border-none bg-transparent h-7 p-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-sm text-zinc-100"
          />
        </div>

        <div className="flex items-center border-b border-zinc-800 pb-1.5 gap-2">
          <span className="text-xs text-zinc-500 w-8 font-mono select-none">Cc:</span>
          <Input
            type="text"
            value={composeState.cc}
            onChange={(e) => updateComposeFields({ cc: e.target.value })}
            placeholder="cc1@example.com, cc2@example.com"
            disabled={composeState.isSending}
            className="border-none bg-transparent h-7 p-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-sm text-zinc-100"
          />
        </div>

        <div className="flex items-center border-b border-zinc-800 pb-1.5 gap-2">
          <span className="text-xs text-zinc-500 w-8 font-mono select-none">Sub:</span>
          <Input
            type="text"
            value={composeState.subject}
            onChange={(e) => updateComposeFields({ subject: e.target.value })}
            placeholder="Email Subject"
            disabled={composeState.isSending}
            className="border-none bg-transparent h-7 p-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-sm font-medium text-zinc-100"
          />
        </div>

        <div className="flex-1 flex flex-col min-h-0 pt-2">
          <Textarea
            value={composeState.body}
            onChange={(e) => updateComposeFields({ body: e.target.value })}
            placeholder="Write your email here..."
            disabled={composeState.isSending}
            className="flex-1 border-none bg-transparent p-0 resize-none focus-visible:ring-0 focus-visible:ring-offset-0 text-sm text-zinc-300 leading-relaxed font-sans placeholder:text-zinc-650"
          />
        </div>

        {/* Footer Actions */}
        <div className="border-t border-zinc-800 pt-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-zinc-500">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="w-8 h-8 rounded-lg hover:text-zinc-300 hover:bg-zinc-800"
              title="Attach files (Gmail)"
              disabled
            >
              <Paperclip className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={handleDiscard}
              className="text-zinc-400 hover:bg-zinc-800 hover:text-white font-medium"
              disabled={composeState.isSending}
            >
              Discard
            </Button>
            <Button
              type="submit"
              disabled={composeState.isSending || !composeState.to}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium shadow-md shadow-indigo-600/10 gap-2 pr-5 px-4"
            >
              <Send className="w-4 h-4" />
              {composeState.isSending ? "Sending..." : "Send"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
