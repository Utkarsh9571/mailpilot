import { create } from "zustand";
import { PendingAction, ActionLogEntry } from "../types/store";

interface AssistantStore {
  pendingAction: PendingAction | null;
  actionLogs: ActionLogEntry[];
  
  setPendingAction: (action: PendingAction | null) => void;
  confirmPendingAction: () => void;
  cancelPendingAction: () => void;
  logAction: (entry: Omit<ActionLogEntry, "id" | "timestamp">) => void;
  clearLogs: () => void;
}

export const useAssistantStore = create<AssistantStore>((set) => ({
  pendingAction: null,
  actionLogs: [],

  setPendingAction: (action) => set({ pendingAction: action }),
  
  confirmPendingAction: () => {
    set((state) => {
      if (state.pendingAction?.onConfirm) {
        try {
          state.pendingAction.onConfirm();
        } catch (e) {
          console.error("Error executing pending action confirmation:", e);
        }
      }
      return { pendingAction: null };
    });
  },

  cancelPendingAction: () => {
    set((state) => {
      if (state.pendingAction?.onCancel) {
        try {
          state.pendingAction.onCancel();
        } catch (e) {
          console.error("Error executing pending action cancellation:", e);
        }
      }
      return { pendingAction: null };
    });
  },

  logAction: (entry) =>
    set((state) => ({
      actionLogs: [
        {
          id: Math.random().toString(36).substring(7),
          timestamp: new Date(),
          ...entry,
        },
        ...state.actionLogs,
      ],
    })),

  clearLogs: () => set({ actionLogs: [] }),
}));
