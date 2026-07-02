"use client";

import React, { useEffect } from "react";
import { MailNavbar } from "../mail/MailNavbar";
import { MailCompose } from "../mail/MailCompose";
import { ActionConfirm } from "../assistant/ActionConfirm";
import { toast } from "sonner";

interface MainLayoutProps {
  children: React.ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  // Setup Server-Sent Events (SSE) stream on client mount for real-time notifications
  useEffect(() => {
    const eventSource = new EventSource("/api/realtime/sse");

    eventSource.addEventListener("connected", () => {
      console.log("SSE Connection established");
    });

    eventSource.addEventListener("mail_sync", () => {
      console.log("SSE sync signal received, broadcasting window refresh");
      // Fire custom event so that MailList listens and triggers silent refreshes
      window.dispatchEvent(new CustomEvent("mail_sync"));
      toast.success("Inbox synced!", {
        description: "New mail activity has been processed.",
      });
    });

    eventSource.onerror = (err) => {
      console.warn("SSE connection encountered error, stream will attempt to auto-reconnect", err);
    };

    return () => {
      eventSource.close();
    };
  }, []);

  return (
    <div className="flex h-screen w-full bg-zinc-950 overflow-hidden text-zinc-50 font-sans antialiased">
      {/* Sidebar Navigation */}
      <MailNavbar />

      {/* Main Mail App Pane */}
      <main className="flex-1 flex flex-col min-w-0 bg-zinc-900/10 border-r border-zinc-800">
        {children}
      </main>

      {/* Compose overlay modals */}
      <MailCompose />

      {/* Action confirmation dialogs for AI */}
      <ActionConfirm />
    </div>
  );
}
