"use client";

import React, { useEffect, use } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { MailNavbar } from "@/components/mail/MailNavbar";
import { MailFilters } from "@/components/mail/MailFilters";
import { MailList } from "@/components/mail/MailList";
import { MailDetail } from "@/components/mail/MailDetail";
import { useMailStore } from "@/store/mailStore";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function EmailDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const { status } = useSession();
  const router = useRouter();
  const { setView, setEmails, setLoading, setSelectedEmail } = useMailStore();

  // Redirect to login if unauthenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
    }
  }, [status, router]);

  // Sync view and fetch sibling emails on load
  useEffect(() => {
    const fetchEmailAndSetView = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/gmail/messages/${id}`);
        if (res.ok) {
          const email = await res.json();
          setSelectedEmail(email);

          // Determine view based on labels
          const isSent = email.labelIds.includes("SENT");
          const viewLabel = isSent ? "sent" : "inbox";
          setView(viewLabel);

          // Fetch the sibling emails for the selected list view
          const listRes = await fetch(`/api/gmail/messages?label=${viewLabel.toUpperCase()}`);
          if (listRes.ok) {
            const listData = await listRes.json();
            setEmails(listData);
          }
        }
      } catch (err) {
        console.error("Error loading email detail page:", err);
      } finally {
        setLoading(false);
      }
    };

    if (status === "authenticated" || status === "loading") {
      fetchEmailAndSetView();
    }
  }, [id, status, setView, setSelectedEmail, setEmails, setLoading]);

  // Real-time mail sync via SSE connection
  useEffect(() => {
    const sse = new EventSource("/api/realtime/sse");

    const handleSync = async () => {
      try {
        const view = useMailStore.getState().currentView;
        const res = await fetch(`/api/gmail/messages?label=${view.toUpperCase()}`);
        if (res.ok) {
          const data = await res.json();
          setEmails(data);
        }
      } catch (e) {
        console.error("SSE sync error", e);
      }
    };

    sse.addEventListener("mail_sync", handleSync);

    return () => {
      sse.removeEventListener("mail_sync", handleSync);
      sse.close();
    };
  }, [setEmails]);

  if (status === "loading") {
    return (
      <div className="flex h-screen items-center justify-center bg-zinc-950 text-zinc-400 font-mono text-sm">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-ping" />
          <span>Opening MailPilot Message...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-zinc-950 text-zinc-100 font-sans antialiased">
      {/* Sidebar Navigation */}
      <MailNavbar />

      {/* Main Mail Container */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Filters and Counters */}
        <MailFilters />

        {/* 2-Column Listing + Detail */}
        <div className="flex flex-1 overflow-hidden">
          <div className="w-full md:w-105 flex shrink-0 flex-col overflow-hidden">
            <MailList />
          </div>
          <MailDetail />
        </div>
      </div>
    </div>
  );
}
