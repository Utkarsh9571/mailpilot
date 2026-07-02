import { useMailStore } from "@/store/mailStore";
import { useAssistantStore } from "@/store/assistantStore";
import { NavigateToPayload } from "@/types/actions";
import { useRouter } from "next/navigation";

type AppRouter = ReturnType<typeof useRouter>;
let globalRouter: AppRouter | null = null;

export const registerRouter = (router: AppRouter) => {
  globalRouter = router;
};

export const navigateTo = (payload: NavigateToPayload) => {
  const { setView, openCompose } = useMailStore.getState();
  const { logAction } = useAssistantStore.getState();

  if (payload.view === "compose") {
    openCompose("new");
  } else {
    setView(payload.view);
  }

  if (globalRouter) {
    globalRouter.push(`/${payload.view}`);
  } else if (typeof window !== "undefined") {
    window.location.href = `/${payload.view}`;
  }

  logAction({
    action: "navigate_to",
    payload: payload as unknown as Record<string, unknown>,
    result: "success",
    message: `Navigated to ${payload.view}`,
  });
};
