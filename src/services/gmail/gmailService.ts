import { google } from "googleapis";
import { GmailMessage, GmailLabel, ComposePayload } from "@/types/mail";

// Realistic Mock Database
let mockEmails: GmailMessage[] = [
  {
    id: "msg-1",
    threadId: "thread-1",
    labelIds: ["INBOX", "UNREAD"],
    snippet: "Hey, can we reschedule our 1:1 meeting to 3 PM tomorrow?",
    from: { name: "Sarah Jenkins", email: "sarah@example.com" },
    to: [{ name: "Demo Evaluator", email: "evaluator@example.com" }],
    cc: [],
    subject: "Rescheduling 1:1 Meeting",
    date: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
    body: {
      text: "Hey, I have a conflict at our usual 1:1 time tomorrow. Can we move it to 3 PM? Let me know if that works for you. Thanks!",
      html: "<p>Hey,</p><p>I have a conflict at our usual 1:1 time tomorrow. Can we move it to 3 PM? Let me know if that works for you.</p><p>Thanks!</p>",
    },
    attachments: [],
    isUnread: true,
    isStarred: false,
  },
  {
    id: "msg-2",
    threadId: "thread-2",
    labelIds: ["INBOX"],
    snippet: "Here is the project status report for Q2. Everything is on track.",
    from: { name: "David Chen", email: "david.chen@example.com" },
    to: [{ name: "Demo Evaluator", email: "evaluator@example.com" }],
    cc: [],
    subject: "Q2 Project Status Update",
    date: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 days ago
    body: {
      text: "Hi Team,\n\nI am happy to report that all milestones for Q2 are on track. Development on the core modules is complete and we are moving to QA.\n\nBest,\nDavid",
      html: "<p>Hi Team,</p><p>I am happy to report that all milestones for Q2 are on track. Development on the core modules is complete and we are moving to QA.</p><p>Best,<br>David</p>",
    },
    attachments: [
      {
        id: "att-1",
        filename: "Q2_Status_Report.pdf",
        mimeType: "application/pdf",
        size: 1542000,
      },
    ],
    isUnread: false,
    isStarred: true,
  },
  {
    id: "msg-3",
    threadId: "thread-3",
    labelIds: ["INBOX"],
    snippet: "Please review the design system updates for the new dashboard. I need your feedback by Friday.",
    from: { name: "Sarah Jenkins", email: "sarah@example.com" },
    to: [{ name: "Demo Evaluator", email: "evaluator@example.com" }],
    cc: [],
    subject: "Design System Updates",
    date: new Date(Date.now() - 86400000 * 5).toISOString(), // 5 days ago
    body: {
      text: "Hi, I've pushed the new buttons and typography tokens to the Figma file. Let me know what you think.",
      html: "<p>Hi,</p><p>I've pushed the new buttons and typography tokens to the Figma file. Let me know what you think.</p>",
    },
    attachments: [],
    isUnread: false,
    isStarred: false,
  },
  {
    id: "msg-4",
    threadId: "thread-4",
    labelIds: ["SENT"],
    snippet: "Sent application details for Processity hiring challenge.",
    from: { name: "Demo Evaluator", email: "evaluator@example.com" },
    to: [{ name: "Hiring Manager", email: "hiring@processity.ai" }],
    cc: [],
    subject: "Processity Hiring Challenge Submission - MailPilot",
    date: new Date(Date.now() - 86400000 * 1).toISOString(), // 1 day ago
    body: {
      text: "Hi team,\n\nI have successfully submitted my project application. Looking forward to your feedback.\n\nRegards,\nDemo Evaluator",
      html: "<p>Hi team,</p><p>I have successfully submitted my project application. Looking forward to your feedback.</p><p>Regards,<br>Demo Evaluator</p>",
    },
    attachments: [],
    isUnread: false,
    isStarred: false,
  }
];

// Active SSE listeners for live notification sync
const activeSseClients: { id: string; send: (data: string) => void }[] = [];

export function addSseClient(id: string, send: (data: string) => void) {
  activeSseClients.push({ id, send });
}

export function removeSseClient(id: string) {
  const index = activeSseClients.findIndex(c => c.id === id);
  if (index !== -1) activeSseClients.splice(index, 1);
}

export function broadcastMailSync() {
  activeSseClients.forEach(client => {
    try {
      client.send(JSON.stringify({ type: "mail_sync", timestamp: new Date() }));
    } catch (e) {
      console.error("Error sending SSE to client", client.id, e);
    }
  });
}

// Get standard OAuth2 Client
function getGmailClient(accessToken: string) {
  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({ access_token: accessToken });
  return google.gmail({ version: "v1", auth: oauth2Client });
}

export const gmailService = {
  async getMessages(accessToken: string | undefined, query: { label?: string; q?: string }): Promise<GmailMessage[]> {
    if (!accessToken) {
      // Mock mode implementation
      let filtered = [...mockEmails];
      
      const label = query.label?.toUpperCase() || "INBOX";
      if (label === "STARRED") {
        filtered = filtered.filter(m => m.isStarred);
      } else if (label === "TRASH") {
        filtered = filtered.filter(m => m.labelIds.includes("TRASH"));
      } else if (label === "SENT") {
        filtered = filtered.filter(m => m.labelIds.includes("SENT"));
      } else {
        // Inbox fallback
        filtered = filtered.filter(m => m.labelIds.includes("INBOX") && !m.labelIds.includes("TRASH"));
      }

      // Filter by custom search query if provided
      if (query.q) {
        const term = query.q.toLowerCase();
        filtered = filtered.filter(m => 
          m.subject.toLowerCase().includes(term) ||
          m.snippet.toLowerCase().includes(term) ||
          m.from.name.toLowerCase().includes(term) ||
          m.from.email.toLowerCase().includes(term) ||
          m.body.text.toLowerCase().includes(term)
        );
      }

      // Sort by date descending
      return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }

    try {
      const gmail = getGmailClient(accessToken);
      
      // Build q string
      let gmailQuery = "";
      if (query.label) {
        if (query.label === "starred") {
          gmailQuery += "is:starred ";
        } else if (query.label === "sent") {
          gmailQuery += "is:sent ";
        } else if (query.label === "trash") {
          gmailQuery += "is:trash ";
        } else {
          gmailQuery += `label:${query.label} `;
        }
      } else {
        gmailQuery += "label:INBOX ";
      }
      
      if (query.q) {
        gmailQuery += query.q;
      }

      const response = await gmail.users.messages.list({
        userId: "me",
        q: gmailQuery.trim(),
        maxResults: 25,
      });

      if (!response.data.messages) return [];

      const parsedMessages = await Promise.all(
        response.data.messages.map(async (m) => {
          const detail = await gmail.users.messages.get({
            userId: "me",
            id: m.id!,
          });
          return parseGmailMessage(detail.data);
        })
      );

      return parsedMessages;
    } catch (error) {
      console.error("Gmail fetch error:", error);
      throw error;
    }
  },

  async getMessageDetails(accessToken: string | undefined, messageId: string): Promise<GmailMessage> {
    if (!accessToken) {
      const email = mockEmails.find(m => m.id === messageId);
      if (!email) throw new Error("Email not found");
      return email;
    }

    try {
      const gmail = getGmailClient(accessToken);
      const res = await gmail.users.messages.get({
        userId: "me",
        id: messageId,
      });
      return parseGmailMessage(res.data);
    } catch (error) {
      console.error(`Error fetching message ${messageId}:`, error);
      throw error;
    }
  },

  async sendMessage(accessToken: string | undefined, payload: ComposePayload): Promise<GmailMessage> {
    if (!accessToken) {
      // Create new mock email
      const newMail: GmailMessage = {
        id: `msg-${Math.random().toString(36).substring(7)}`,
        threadId: payload.threadId || `thread-${Math.random().toString(36).substring(7)}`,
        labelIds: ["SENT"],
        snippet: payload.body.substring(0, 80),
        from: { name: "Demo Evaluator", email: "evaluator@example.com" },
        to: [{ name: payload.to.split("@")[0], email: payload.to }],
        cc: payload.cc ? payload.cc.split(",").map(c => ({ name: c.trim().split("@")[0], email: c.trim() })) : [],
        subject: payload.subject,
        date: new Date().toISOString(),
        body: {
          text: payload.body,
          html: `<p>${payload.body.replace(/\n/g, "<br>")}</p>`,
        },
        attachments: [],
        isUnread: false,
        isStarred: false,
      };

      mockEmails.unshift(newMail);

      // Simulate an automated auto-reply after 4 seconds to show off the real-time sync (SSE)!
      setTimeout(() => {
        const replyMail: GmailMessage = {
          id: `msg-${Math.random().toString(36).substring(7)}`,
          threadId: newMail.threadId,
          labelIds: ["INBOX", "UNREAD"],
          snippet: `Re: ${newMail.subject} - Thanks for your message!`,
          from: { name: newMail.to[0].name || "Auto-Responder", email: newMail.to[0].email },
          to: [{ name: "Demo Evaluator", email: "evaluator@example.com" }],
          cc: [],
          subject: `Re: ${newMail.subject}`,
          date: new Date().toISOString(),
          body: {
            text: `Hi Demo Evaluator,\n\nI received your email regarding "${newMail.subject}". This is an automated sync simulation response for the Processity challenge!\n\nBest,\n${newMail.to[0].name || "Partner"}`,
            html: `<p>Hi Demo Evaluator,</p><p>I received your email regarding "<strong>${newMail.subject}</strong>". This is an automated sync simulation response for the Processity challenge!</p><p>Best,<br>${newMail.to[0].name || "Partner"}</p>`,
          },
          attachments: [],
          isUnread: true,
          isStarred: false,
        };
        mockEmails.unshift(replyMail);
        
        // Push notification via SSE to client
        broadcastMailSync();
      }, 4000);

      return newMail;
    }

    try {
      const gmail = getGmailClient(accessToken);

      // Construct MIME Message
      const utf8Subject = `=?utf-8?B?${Buffer.from(payload.subject).toString("base64")}?=`;
      const headers = [
        `To: ${payload.to}`,
        payload.cc ? `Cc: ${payload.cc}` : "",
        `Subject: ${utf8Subject}`,
        "Content-Type: text/html; charset=utf-8",
        "MIME-Version: 1.0",
      ].filter(Boolean);

      if (payload.inReplyTo) {
        headers.push(`In-Reply-To: ${payload.inReplyTo}`);
        headers.push(`References: ${payload.inReplyTo}`);
      }

      const emailContent = `${headers.join("\r\n")}\r\n\r\n${payload.body}`;
      const base64EncodedEmail = Buffer.from(emailContent)
        .toString("base64")
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");

      const res = await gmail.users.messages.send({
        userId: "me",
        requestBody: {
          raw: base64EncodedEmail,
          threadId: payload.threadId || undefined,
        },
      });

      const parsedMsg = await gmail.users.messages.get({
        userId: "me",
        id: res.data.id!,
      });

      return parseGmailMessage(parsedMsg.data);
    } catch (error) {
      console.error("Error sending email through Gmail:", error);
      throw error;
    }
  },

  async updateMessageLabels(accessToken: string | undefined, messageId: string, addLabelIds: string[], removeLabelIds: string[]): Promise<void> {
    if (!accessToken) {
      const email = mockEmails.find(m => m.id === messageId);
      if (email) {
        email.labelIds = email.labelIds.filter(l => !removeLabelIds.includes(l));
        email.labelIds.push(...addLabelIds);
        if (removeLabelIds.includes("UNREAD")) email.isUnread = false;
        if (addLabelIds.includes("UNREAD")) email.isUnread = true;
        if (addLabelIds.includes("STARRED")) email.isStarred = true;
        if (removeLabelIds.includes("STARRED")) email.isStarred = false;
      }
      return;
    }

    try {
      const gmail = getGmailClient(accessToken);
      await gmail.users.messages.modify({
        userId: "me",
        id: messageId,
        requestBody: {
          addLabelIds,
          removeLabelIds,
        },
      });
    } catch (error) {
      console.error(`Error updating labels for ${messageId}:`, error);
      throw error;
    }
  }
};

// Parser utility for Gmail REST API messages
function parseGmailMessage(message: any): GmailMessage {
  const headers = message.payload?.headers || [];
  
  const getHeader = (name: string) => {
    const header = headers.find((h: any) => h.name.toLowerCase() === name.toLowerCase());
    return header ? header.value : "";
  };

  const parseEmailAddress = (rawString: string): { name: string; email: string } => {
    if (!rawString) return { name: "", email: "" };
    const match = rawString.match(/^(.*?)\s*<(.*?)>$/);
    if (match) {
      return { name: match[1].replace(/['"]/g, "").trim(), email: match[2].trim() };
    }
    return { name: rawString.split("@")[0], email: rawString.trim() };
  };

  const parseMultiEmailAddresses = (rawString: string): { name: string; email: string }[] => {
    if (!rawString) return [];
    return rawString.split(",").map(parseEmailAddress);
  };

  // Parse Body
  let bodyText = "";
  let bodyHtml = "";

  const extractBody = (part: any) => {
    if (!part) return;
    if (part.mimeType === "text/plain" && part.body?.data) {
      bodyText = Buffer.from(part.body.data, "base64").toString("utf-8");
    } else if (part.mimeType === "text/html" && part.body?.data) {
      bodyHtml = Buffer.from(part.body.data, "base64").toString("utf-8");
    } else if (part.parts) {
      part.parts.forEach(extractBody);
    }
  };

  if (message.payload) {
    extractBody(message.payload);
  }

  if (!bodyText && message.snippet) {
    bodyText = message.snippet;
  }
  if (!bodyHtml) {
    bodyHtml = `<p>${bodyText.replace(/\n/g, "<br>")}</p>`;
  }

  // Parse attachments metadata
  const attachments: any[] = [];
  const findAttachments = (part: any) => {
    if (!part) return;
    if (part.filename && part.body?.attachmentId) {
      attachments.push({
        id: part.body.attachmentId,
        filename: part.filename,
        mimeType: part.mimeType,
        size: part.body.size || 0,
      });
    } else if (part.parts) {
      part.parts.forEach(findAttachments);
    }
  };
  findAttachments(message.payload);

  const labelIds = message.labelIds || [];

  return {
    id: message.id!,
    threadId: message.threadId!,
    labelIds,
    snippet: message.snippet || "",
    from: parseEmailAddress(getHeader("From")),
    to: parseMultiEmailAddresses(getHeader("To")),
    cc: parseMultiEmailAddresses(getHeader("Cc")),
    subject: getHeader("Subject") || "(No Subject)",
    date: getHeader("Date") || new Date().toISOString(),
    body: {
      text: bodyText,
      html: bodyHtml,
    },
    attachments,
    isUnread: labelIds.includes("UNREAD"),
    isStarred: labelIds.includes("STARRED"),
  };
}
