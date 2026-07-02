export interface ComposeState {
  isOpen: boolean;
  mode: "new" | "reply" | "forward";
  to: string;
  cc: string;
  bcc: string;
  subject: string;
  body: string;
  inReplyTo: string | null;
  threadId: string | null;
  isDirty: boolean;
  isSending: boolean;
}

export interface Notification {
  id: string;
  type: "success" | "error" | "info";
  message: string;
  timestamp: Date;
}

export interface ActionLogEntry {
  id: string;
  action: string;
  payload: Record<string, unknown>;
  result: "success" | "error";
  message: string;
  timestamp: Date;
}

export interface PendingAction {
  action: string;
  description: string;
  requiresConfirmation: boolean;
  onConfirm?: () => void;
  onCancel?: () => void;
}

export const DEFAULT_COMPOSE_STATE: ComposeState = {
  isOpen: false,
  mode: "new",
  to: "",
  cc: "",
  bcc: "",
  subject: "",
  body: "",
  inReplyTo: null,
  threadId: null,
  isDirty: false,
  isSending: false,
};
