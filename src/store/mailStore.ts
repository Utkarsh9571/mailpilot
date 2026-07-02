import { create } from "zustand";
import { GmailMessage, MailFilter } from "../types/mail";
import { ComposeState, DEFAULT_COMPOSE_STATE } from "../types/store";

interface MailStore {
  currentView: "inbox" | "sent" | "starred" | "trash";
  emails: GmailMessage[];
  selectedEmail: GmailMessage | null;
  isLoading: boolean;
  error: string | null;
  filters: MailFilter;
  searchQuery: string;
  composeState: ComposeState;

  setView: (view: "inbox" | "sent" | "starred" | "trash") => void;
  setEmails: (emails: GmailMessage[]) => void;
  setSelectedEmail: (email: GmailMessage | null) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  setFilters: (filters: MailFilter) => void;
  setSearchQuery: (query: string) => void;
  clearFilters: () => void;
  openCompose: (mode: "new" | "reply" | "forward", initialValues?: Partial<ComposeState>) => void;
  closeCompose: () => void;
  updateComposeFields: (fields: Partial<ComposeState>) => void;
  setSending: (isSending: boolean) => void;
}

export const useMailStore = create<MailStore>((set) => ({
  currentView: "inbox",
  emails: [],
  selectedEmail: null,
  isLoading: false,
  error: null,
  filters: {},
  searchQuery: "",
  composeState: DEFAULT_COMPOSE_STATE,

  setView: (view) => set({ currentView: view }),
  setEmails: (emails) => set({ emails }),
  setSelectedEmail: (email) => set({ selectedEmail: email }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  setFilters: (filters) => set({ filters }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  clearFilters: () => set({ filters: {} }),
  openCompose: (mode, initialValues = {}) =>
    set({
      composeState: {
        ...DEFAULT_COMPOSE_STATE,
        isOpen: true,
        mode,
        isDirty: true,
        ...initialValues,
      },
    }),
  closeCompose: () => set({ composeState: DEFAULT_COMPOSE_STATE }),
  updateComposeFields: (fields) =>
    set((state) => ({
      composeState: {
        ...state.composeState,
        ...fields,
        isDirty: true,
      },
    })),
  setSending: (isSending) =>
    set((state) => ({
      composeState: {
        ...state.composeState,
        isSending,
      },
    })),
}));
