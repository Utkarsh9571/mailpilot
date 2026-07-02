"use client";

import { useEffect } from "react";
import { useCopilotAction, useCopilotReadable } from "@copilotkit/react-core";
import { useMailStore } from "@/store/mailStore";
import { useAssistantStore } from "@/store/assistantStore";
import { useRouter } from "next/navigation";
import { composeEmail } from "@/actions/composeEmail";
import { openEmail } from "@/actions/openEmail";
import { filterEmails } from "@/actions/filterEmails";
import { sendEmail } from "@/actions/sendEmail";
import { searchEmails } from "@/actions/searchEmails";
import { replyToEmail } from "@/actions/replyToEmail";
import { archiveEmail } from "@/actions/archiveEmail";
import { navigateTo, registerRouter } from "@/actions/navigateTo";

export function CopilotBindings() {
  const router = useRouter();
  
  const {
    currentView,
    emails,
    selectedEmail,
    filters,
    searchQuery,
  } = useMailStore();

  const { pendingAction } = useAssistantStore();

  // Register the Next.js router instance so plain TS actions can navigate
  useEffect(() => {
    registerRouter(router);
  }, [router]);

  // 1. Share UI context readables with Copilot LLM
  useCopilotReadable({
    description: "The folder view currently displayed (e.g. inbox or sent)",
    value: currentView,
  });

  useCopilotReadable({
    description: "Search queries currently applied in the mail application",
    value: searchQuery,
  });

  useCopilotReadable({
    description: "Filter variables applied to the email thread list",
    value: filters,
  });

  useCopilotReadable({
    description: "List of emails visible in the current folder layout",
    value: emails.map((e) => ({
      id: e.id,
      from: `${e.from.name} <${e.from.email}>`,
      subject: e.subject,
      snippet: e.snippet,
      date: e.date,
      isUnread: e.isUnread,
    })),
  });

  useCopilotReadable({
    description: "Details of the currently opened email thread detail page, if any",
    value: selectedEmail
      ? {
          id: selectedEmail.id,
          subject: selectedEmail.subject,
          from: `${selectedEmail.from.name} <${selectedEmail.from.email}>`,
          body: selectedEmail.body.text,
          date: selectedEmail.date,
        }
      : null,
  });

  useCopilotReadable({
    description: "The active action awaiting confirmation (human-in-the-loop)",
    value: pendingAction,
  });

  // 2. Define Actions to control the UI
  
  // Action: Navigate to different folder views
  useCopilotAction({
    name: "navigate_to",
    description: "Navigate between Inbox, Sent folders.",
    parameters: [
      {
        name: "view",
        type: "string",
        enum: ["inbox", "sent"],
        description: "The target folder name to open",
        required: true,
      },
    ],
    handler: async ({ view }) => {
      navigateTo({ view: view as "inbox" | "sent" | "compose" });
    },
  });

  // Action: Compose Email (Visibly fills in the compose modal)
  useCopilotAction({
    name: "compose_email",
    description: "Open the compose window overlay and populate recipient details, subject, and body text.",
    parameters: [
      { name: "to", type: "string", description: "Email address of the recipient", required: true },
      { name: "subject", type: "string", description: "Email subject line" },
      { name: "body", type: "string", description: "The message contents of the email body" },
      { name: "cc", type: "string", description: "Comma-separated list of CC recipients" },
    ],
    render: (props) => {
      const { to, subject, body } = props.args;
      return (
        <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg text-xs space-y-2 font-sans select-none my-1">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-indigo-400">📝 Composing Draft</span>
            {props.status === "complete" ? (
              <span className="px-1.5 py-0.5 rounded bg-green-500/10 text-green-400 text-[10px] font-mono">Completed</span>
            ) : (
              <span className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 text-[10px] font-mono animate-pulse">Typing...</span>
            )}
          </div>
          <div className="space-y-1">
            <div><span className="text-zinc-500 font-mono">To:</span> <span className="text-zinc-200">{to || "..."}</span></div>
            {subject && <div><span className="text-zinc-500 font-mono">Subject:</span> <span className="text-zinc-200 font-medium">{subject}</span></div>}
            {body && <div className="text-zinc-400 line-clamp-2 mt-1 border-t border-zinc-900 pt-1 text-[11px] leading-relaxed italic">&quot;{body}&quot;</div>}
          </div>
        </div>
      );
    },
    handler: async ({ to, subject, body, cc }) => {
      composeEmail({ to, subject, body, cc });
    },
  });

  // Action: Send email (Requires user verification check)
  useCopilotAction({
    name: "send_email",
    description: "Send the email draft currently open in the compose modal.",
    parameters: [
      {
        name: "confirm",
        type: "boolean",
        description: "Specify true to trigger a confirmation request overlay",
        defaultValue: true,
      },
    ],
    render: (props) => {
      return (
        <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg text-xs space-y-1 font-sans select-none my-1">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-indigo-400">✉️ Sending Message</span>
            {props.status === "complete" ? (
              <span className="text-green-400 font-semibold font-mono">Sent</span>
            ) : (
              <span className="text-zinc-500 animate-pulse font-mono">Awaiting Confirmation</span>
            )}
          </div>
          <div className="text-zinc-400 text-[11px] pt-1">
            {props.status === "complete" 
              ? "✓ The email has been successfully dispatched." 
              : "AI is waiting for draft confirmation/send execution."}
          </div>
        </div>
      );
    },
    handler: async ({ confirm }) => {
      await sendEmail({ confirm });
    },
  });

  // Action: Open a specific email (context-aware search)
  useCopilotAction({
    name: "open_email",
    description: "Navigate to the details page of an email by matching search constraints.",
    parameters: [
      { name: "emailId", type: "string", description: "The specific message ID" },
      { name: "fromSender", type: "string", description: "Name or email of the sender to locate" },
      { name: "position", type: "string", enum: ["latest", "oldest"], description: "Position index fallback" },
    ],
    handler: async ({ emailId, fromSender, position }) => {
      await openEmail({ emailId, fromSender, position });
    },
  });

  // Action: Reply to email (Context-aware: knows current open message)
  useCopilotAction({
    name: "reply_to_email",
    description: "Reply to the currently opened email thread.",
    parameters: [
      { name: "body", type: "string", description: "The body response text to prefill" },
    ],
    handler: async ({ body }) => {
      replyToEmail({ body });
    },
  });

  // Action: Apply Filter command
  useCopilotAction({
    name: "filter_emails",
    description: "Apply specific filters to the active view list.",
    parameters: [
      { name: "from", type: "string", description: "Sender's email or name constraint" },
      { name: "subject", type: "string", description: "Subject line constraint search" },
      { name: "isUnread", type: "boolean", description: "Filter only unread emails if true" },
    ],
    handler: async ({ from, subject, isUnread }) => {
      await filterEmails({ from, subject, isUnread });
    },
  });

  // Action: Search emails via global query
  useCopilotAction({
    name: "search_emails",
    description: "Search emails across the system using standard text queries.",
    parameters: [
      { name: "query", type: "string", description: "Text string to search for", required: true },
    ],
    handler: async ({ query }) => {
      await searchEmails({ query });
    },
  });

  // Action: Archive email
  useCopilotAction({
    name: "archive_email",
    description: "Archive the active email thread or a specific message by ID.",
    parameters: [
      { name: "emailId", type: "string", description: "Target email ID" },
    ],
    handler: async ({ emailId }) => {
      await archiveEmail({ emailId });
    },
  });

  return null;
}
