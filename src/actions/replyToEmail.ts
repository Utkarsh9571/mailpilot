import { useMailStore } from "@/store/mailStore";
import { useAssistantStore } from "@/store/assistantStore";
import { ReplyToEmailPayload } from "@/types/actions";

export const replyToEmail = (payload: ReplyToEmailPayload) => {
  const { selectedEmail, openCompose } = useMailStore.getState();
  const { logAction } = useAssistantStore.getState();

  // Context awareness: if emailId is not specified, use selectedEmail
  const targetEmail = payload.emailId
    ? useMailStore.getState().emails.find((e) => e.id === payload.emailId)
    : selectedEmail;

  if (!targetEmail) {
    logAction({
      action: "reply_to_email",
      payload: payload as unknown as Record<string, unknown>,
      result: "error",
      message: "No email context found to reply to",
    });
    return;
  }

  openCompose("reply", {
    to: targetEmail.from.email,
    subject: targetEmail.subject.toLowerCase().startsWith("re:")
      ? targetEmail.subject
      : `Re: ${targetEmail.subject}`,
    body: payload.body || "",
    inReplyTo: targetEmail.id,
    threadId: targetEmail.threadId,
  });

  logAction({
    action: "reply_to_email",
    payload: payload as unknown as Record<string, unknown>,
    result: "success",
    message: `Opened compose draft in reply to: "${targetEmail.subject}"`,
  });
};
