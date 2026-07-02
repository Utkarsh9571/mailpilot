import { useMailStore } from "@/store/mailStore";
import { useAssistantStore } from "@/store/assistantStore";
import { ArchiveEmailPayload } from "@/types/actions";
import { toast } from "sonner";

export const archiveEmail = async (payload: ArchiveEmailPayload) => {
  const { selectedEmail, emails, setEmails, setSelectedEmail } = useMailStore.getState();
  const { logAction } = useAssistantStore.getState();

  const targetEmail = payload.emailId
    ? emails.find((e) => e.id === payload.emailId)
    : selectedEmail;

  if (!targetEmail) {
    logAction({
      action: "archive_email",
      payload: payload as unknown as Record<string, unknown>,
      result: "error",
      message: "No email context found to archive",
    });
    return;
  }

  try {
    // Call background remove label INBOX
    const res = await fetch(`/api/gmail/messages/${targetEmail.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ removeLabelIds: ["INBOX"] }),
    });

    if (!res.ok) throw new Error("Failed to archive email");

    // Remove from local list
    setEmails(emails.filter((e) => e.id !== targetEmail.id));
    if (selectedEmail?.id === targetEmail.id) {
      setSelectedEmail(null);
    }

    toast.success("Email archived");

    logAction({
      action: "archive_email",
      payload: payload as unknown as Record<string, unknown>,
      result: "success",
      message: `Archived email: "${targetEmail.subject}"`,
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Failed to archive email";
    logAction({
      action: "archive_email",
      payload: payload as unknown as Record<string, unknown>,
      result: "error",
      message: errorMessage,
    });
  }
};
