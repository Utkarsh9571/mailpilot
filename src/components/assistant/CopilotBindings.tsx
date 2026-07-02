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
