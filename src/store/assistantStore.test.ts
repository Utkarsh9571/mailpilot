import { describe, it, expect, beforeEach, vi } from "vitest";
import { useAssistantStore } from "@/store/assistantStore";

describe("assistantStore", () => {
  beforeEach(() => {
    useAssistantStore.setState({
      pendingAction: null,
      actionLogs: [],
    });
  });

  describe("Pending Actions", () => {
    it("should start with no pending action", () => {
      expect(useAssistantStore.getState().pendingAction).toBeNull();
    });

    it("should set a pending action", () => {
      useAssistantStore.getState().setPendingAction({
        action: "send_email",
        description: "Send email to test@test.com",
        requiresConfirmation: true,
      });
      const pending = useAssistantStore.getState().pendingAction;
      expect(pending).not.toBeNull();
      expect(pending!.action).toBe("send_email");
      expect(pending!.requiresConfirmation).toBe(true);
    });

    it("should clear pending action on confirm", () => {
      const confirmFn = vi.fn();
      useAssistantStore.getState().setPendingAction({
        action: "send_email",
        description: "Send",
        requiresConfirmation: true,
        onConfirm: confirmFn,
      });
      useAssistantStore.getState().confirmPendingAction();
      expect(useAssistantStore.getState().pendingAction).toBeNull();
      expect(confirmFn).toHaveBeenCalledOnce();
    });

    it("should clear pending action on cancel", () => {
      const cancelFn = vi.fn();
      useAssistantStore.getState().setPendingAction({
        action: "archive_email",
        description: "Archive",
        requiresConfirmation: true,
        onCancel: cancelFn,
      });
      useAssistantStore.getState().cancelPendingAction();
      expect(useAssistantStore.getState().pendingAction).toBeNull();
      expect(cancelFn).toHaveBeenCalledOnce();
    });

    it("should handle confirm when no callback is set", () => {
      useAssistantStore.getState().setPendingAction({
        action: "send_email",
        description: "Send",
        requiresConfirmation: true,
      });
      // Should not throw
      expect(() => useAssistantStore.getState().confirmPendingAction()).not.toThrow();
      expect(useAssistantStore.getState().pendingAction).toBeNull();
    });
  });

  describe("Action Logs", () => {
    it("should start with empty logs", () => {
      expect(useAssistantStore.getState().actionLogs).toHaveLength(0);
    });

    it("should log an action", () => {
      useAssistantStore.getState().logAction({
        action: "navigate_to",
        payload: { view: "sent" },
        result: "success",
        message: "Navigated to sent",
      });
      const logs = useAssistantStore.getState().actionLogs;
      expect(logs).toHaveLength(1);
      expect(logs[0].action).toBe("navigate_to");
      expect(logs[0].result).toBe("success");
      expect(logs[0].id).toBeDefined();
      expect(logs[0].timestamp).toBeInstanceOf(Date);
    });

    it("should prepend new logs (most recent first)", () => {
      useAssistantStore.getState().logAction({
        action: "navigate_to",
        payload: {},
        result: "success",
        message: "First",
      });
      useAssistantStore.getState().logAction({
        action: "compose_email",
        payload: {},
        result: "success",
        message: "Second",
      });
      const logs = useAssistantStore.getState().actionLogs;
      expect(logs).toHaveLength(2);
      expect(logs[0].action).toBe("compose_email");
      expect(logs[1].action).toBe("navigate_to");
    });

    it("should clear all logs", () => {
      useAssistantStore.getState().logAction({
        action: "test",
        payload: {},
        result: "success",
        message: "test",
      });
      useAssistantStore.getState().clearLogs();
      expect(useAssistantStore.getState().actionLogs).toHaveLength(0);
    });
  });
});
