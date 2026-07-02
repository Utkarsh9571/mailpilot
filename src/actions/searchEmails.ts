import { useMailStore } from "@/store/mailStore";
import { useAssistantStore } from "@/store/assistantStore";
import { SearchEmailsPayload } from "@/types/actions";

export const searchEmails = async (payload: SearchEmailsPayload) => {
  const { setSearchQuery, setEmails, setLoading, currentView } = useMailStore.getState();
  const { logAction } = useAssistantStore.getState();

  setSearchQuery(payload.query);
  setLoading(true);

  try {
    const params = new URLSearchParams();
    params.append("label", currentView.toUpperCase());
    if (payload.query) {
      params.append("q", payload.query);
    }

    const res = await fetch(`/api/gmail/messages?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setEmails(data);
      logAction({
        action: "search_emails",
        payload: payload as unknown as Record<string, unknown>,
        result: "success",
        message: `Searched for "${payload.query}". Found ${data.length} emails.`,
      });
    } else {
      throw new Error("Search failed");
    }
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Failed to complete search";
    logAction({
      action: "search_emails",
      payload: payload as unknown as Record<string, unknown>,
      result: "error",
      message: errorMessage,
    });
  } finally {
    setLoading(false);
  }
};
