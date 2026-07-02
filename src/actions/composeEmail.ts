import { useMailStore } from "@/store/mailStore";
import { useAssistantStore } from "@/store/assistantStore";
import { ComposeEmailPayload } from "@/types/actions";

export const composeEmail = (payload: ComposeEmailPayload) => {
  const { openCompose } = useMailStore.getState();
  const { logAction } = useAssistantStore.getState();

  openCompose("new", {
    to: payload.to,
    cc: payload.cc || "",
    subject: payload.subject || "",
    body: payload.body || "",
  });

  logAction({
    action: "compose_email",
    payload: payload as any,
    result: "success",
    message: `Opened compose modal for ${payload.to}`,
  });
};
