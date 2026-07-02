import { useMailStore } from "@/store/mailStore";
import { useAssistantStore } from "@/store/assistantStore";
import { OpenEmailPayload } from "@/types/actions";

export const openEmail = async (payload: OpenEmailPayload) => {
  const { emails, setSelectedEmail, setView } = useMailStore.getState();
  const { logAction } = useAssistantStore.getState();

  let targetEmail = null;

  if (payload.emailId) {
    targetEmail = emails.find((e) => e.id === payload.emailId) || null;
    if (!targetEmail) {
      try {
        const res = await fetch(`/api/gmail/messages/${payload.emailId}`);
        if (res.ok) {
          targetEmail = await res.json();
        }
      } catch (err) {
        console.error("Failed to fetch email by ID", err);
      }
    }
  } else if (payload.fromSender) {
    const senderTerm = payload.fromSender.toLowerCase();
    const matches = emails.filter(
      (e) =>
        e.from.name.toLowerCase().includes(senderTerm) ||
        e.from.email.toLowerCase().includes(senderTerm)
    );
    if (payload.position === "oldest") {
      targetEmail = matches[matches.length - 1] || null;
    } else {
      // Default: latest
      targetEmail = matches[0] || null;
    }
  } else if (payload.position === "latest") {
    targetEmail = emails[0] || null;
  } else if (payload.position === "oldest") {
    targetEmail = emails[emails.length - 1] || null;
  }

  if (targetEmail) {
    setSelectedEmail(targetEmail);
    
    // Mark as read in store locally if unread
    if (targetEmail.isUnread) {
      targetEmail.isUnread = false;
      targetEmail.labelIds = targetEmail.labelIds.filter((l: string) => l !== "UNREAD");
      
      // Update label in background
      fetch(`/api/gmail/messages/${targetEmail.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ removeLabelIds: ["UNREAD"] }),
      }).catch((err) => console.error("Error marking read", err));
    }

    logAction({
      action: "open_email",
      payload: payload as any,
      result: "success",
      message: `Opened email: "${targetEmail.subject}" from ${targetEmail.from.name}`,
    });
  } else {
    logAction({
      action: "open_email",
      payload: payload as any,
      result: "error",
      message: "No matching email found to open",
    });
  }
};
