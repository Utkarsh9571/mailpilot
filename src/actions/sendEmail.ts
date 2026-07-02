import { useMailStore } from "@/store/mailStore";
import { useAssistantStore } from "@/store/assistantStore";
import { SendEmailPayload } from "@/types/actions";
import { toast } from "sonner";

export const sendEmail = async (payload: SendEmailPayload = {}) => {
  const { composeState, closeCompose, setSending, setEmails, currentView } = useMailStore.getState();
  const { setPendingAction, logAction } = useAssistantStore.getState();

  if (!composeState.isOpen) {
    logAction({
      action: "send_email",
      payload: payload as unknown as Record<string, unknown>,
      result: "error",
      message: "No active compose window open",
    });
    return;
  }

  const executeSend = async () => {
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

      if (!response.ok) throw new Error("Failed to send email");

      toast.dismiss(loadingToast);
      toast.success("Email sent successfully!");

      logAction({
        action: "send_email",
        payload: { to: composeState.to, subject: composeState.subject },
        result: "success",
        message: "Email sent successfully",
      });

      // Refetch emails
      const listRes = await fetch(`/api/gmail/messages?label=${currentView.toUpperCase()}`);
      if (listRes.ok) {
        const data = await listRes.json();
        setEmails(data);
      }
      closeCompose();
    } catch (err: unknown) {
      toast.dismiss(loadingToast);
      const errorMessage = err instanceof Error ? err.message : "Failed to send email";
      toast.error(errorMessage);
      setSending(false);
    }
  };

  if (payload.confirm !== false) {
    setPendingAction({
      action: "send_email",
      description: `Send email to ${composeState.to} with subject "${composeState.subject || "(No Subject)"}"?`,
      requiresConfirmation: true,
      onConfirm: executeSend,
    });
  } else {
    await executeSend();
  }
};
