import { useMailStore } from "@/store/mailStore";
import { useAssistantStore } from "@/store/assistantStore";
import { FilterEmailsPayload } from "@/types/actions";

export const filterEmails = async (payload: FilterEmailsPayload) => {
  const { setFilters, setEmails, setLoading, currentView } = useMailStore.getState();
  const { logAction } = useAssistantStore.getState();

  // Map to store filter interface
  setFilters({
    from: payload.from,
    subject: payload.subject,
    isUnread: payload.isUnread,
    hasAttachment: payload.hasAttachment,
  });

  setLoading(true);
  try {
    const params = new URLSearchParams();
    params.append("label", currentView.toUpperCase());

    // Build q parameter for query
    let q = "";
    if (payload.from) q += `from:${payload.from} `;
    if (payload.subject) q += `subject:${payload.subject} `;
    if (payload.isUnread !== undefined) {
      q += payload.isUnread ? "is:unread " : "is:read ";
    }
    if (payload.after) q += `after:${payload.after} `;
    if (payload.before) q += `before:${payload.before} `;
    if (payload.hasAttachment) q += "has:attachment ";

    if (q) params.append("q", q.trim());

    const res = await fetch(`/api/gmail/messages?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setEmails(data);
      logAction({
        action: "filter_emails",
        payload: payload as any,
        result: "success",
        message: `Applied filters. Found ${data.length} emails.`,
      });
    } else {
      throw new Error("Failed to fetch filtered emails");
    }
  } catch (error: any) {
    logAction({
      action: "filter_emails",
      payload: payload as any,
      result: "error",
      message: error.message || "Failed to apply filters",
    });
  } finally {
    setLoading(false);
  }
};
