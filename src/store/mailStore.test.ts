import { describe, it, expect, beforeEach } from "vitest";
import { useMailStore } from "@/store/mailStore";
import { DEFAULT_COMPOSE_STATE } from "@/types/store";
import { GmailMessage } from "@/types/mail";

const createMockEmail = (overrides: Partial<GmailMessage> = {}): GmailMessage => ({
  id: "msg-001",
  threadId: "thread-001",
  labelIds: ["INBOX", "UNREAD"],
  snippet: "This is a test email preview snippet.",
  from: { name: "Sarah Jenkins", email: "sarah@example.com" },
  to: [{ name: "You", email: "user@example.com" }],
  cc: [],
  subject: "Test Email Subject",
  date: new Date().toISOString(),
  body: { text: "Hello, this is a test body.", html: "" },
  attachments: [],
  isUnread: true,
  isStarred: false,
  ...overrides,
});

describe("mailStore", () => {
  beforeEach(() => {
    // Reset store to initial state before each test
    useMailStore.setState({
      currentView: "inbox",
      emails: [],
      selectedEmail: null,
      isLoading: false,
      error: null,
      filters: {},
      searchQuery: "",
      composeState: DEFAULT_COMPOSE_STATE,
    });
  });

  describe("View Navigation", () => {
    it("should default to inbox view", () => {
      expect(useMailStore.getState().currentView).toBe("inbox");
    });

    it("should switch to sent view", () => {
      useMailStore.getState().setView("sent");
      expect(useMailStore.getState().currentView).toBe("sent");
    });

    it("should switch back to inbox from sent", () => {
      useMailStore.getState().setView("sent");
      useMailStore.getState().setView("inbox");
      expect(useMailStore.getState().currentView).toBe("inbox");
    });
  });

  describe("Email List Management", () => {
    it("should start with empty email list", () => {
      expect(useMailStore.getState().emails).toHaveLength(0);
    });

    it("should set emails", () => {
      const emails = [createMockEmail(), createMockEmail({ id: "msg-002", subject: "Second" })];
      useMailStore.getState().setEmails(emails);
      expect(useMailStore.getState().emails).toHaveLength(2);
    });

    it("should replace entire email list on setEmails", () => {
      useMailStore.getState().setEmails([createMockEmail()]);
      useMailStore.getState().setEmails([createMockEmail({ id: "msg-new" })]);
      expect(useMailStore.getState().emails).toHaveLength(1);
      expect(useMailStore.getState().emails[0].id).toBe("msg-new");
    });
  });

  describe("Email Selection", () => {
    it("should select an email", () => {
      const email = createMockEmail();
      useMailStore.getState().setSelectedEmail(email);
      expect(useMailStore.getState().selectedEmail).toEqual(email);
    });

    it("should clear selected email", () => {
      useMailStore.getState().setSelectedEmail(createMockEmail());
      useMailStore.getState().setSelectedEmail(null);
      expect(useMailStore.getState().selectedEmail).toBeNull();
    });
  });

  describe("Loading State", () => {
    it("should toggle loading state", () => {
      expect(useMailStore.getState().isLoading).toBe(false);
      useMailStore.getState().setLoading(true);
      expect(useMailStore.getState().isLoading).toBe(true);
      useMailStore.getState().setLoading(false);
      expect(useMailStore.getState().isLoading).toBe(false);
    });
  });

  describe("Filters", () => {
    it("should set filters", () => {
      useMailStore.getState().setFilters({ isUnread: true });
      expect(useMailStore.getState().filters.isUnread).toBe(true);
    });

    it("should replace filters entirely on setFilters", () => {
      useMailStore.getState().setFilters({ from: "sarah@example.com" });
      useMailStore.getState().setFilters({ subject: "Meeting" });
      const filters = useMailStore.getState().filters;
      expect(filters.subject).toBe("Meeting");
      expect(filters.from).toBeUndefined();
    });

    it("should clear all filters", () => {
      useMailStore.getState().setFilters({ isUnread: true, from: "test@test.com" });
      useMailStore.getState().clearFilters();
      expect(useMailStore.getState().filters).toEqual({});
    });
  });

  describe("Search Query", () => {
    it("should set search query", () => {
      useMailStore.getState().setSearchQuery("budget report");
      expect(useMailStore.getState().searchQuery).toBe("budget report");
    });

    it("should clear search query", () => {
      useMailStore.getState().setSearchQuery("test");
      useMailStore.getState().setSearchQuery("");
      expect(useMailStore.getState().searchQuery).toBe("");
    });
  });

  describe("Compose State", () => {
    it("should start with compose closed", () => {
      expect(useMailStore.getState().composeState.isOpen).toBe(false);
    });

    it("should open compose in new mode", () => {
      useMailStore.getState().openCompose("new");
      const compose = useMailStore.getState().composeState;
      expect(compose.isOpen).toBe(true);
      expect(compose.mode).toBe("new");
    });

    it("should open compose with pre-filled values", () => {
      useMailStore.getState().openCompose("new", {
        to: "john@example.com",
        subject: "Meeting Tomorrow",
        body: "Hi John, let's meet.",
      });
      const compose = useMailStore.getState().composeState;
      expect(compose.to).toBe("john@example.com");
      expect(compose.subject).toBe("Meeting Tomorrow");
      expect(compose.body).toBe("Hi John, let's meet.");
    });

    it("should open compose in reply mode with threadId", () => {
      useMailStore.getState().openCompose("reply", {
        to: "sarah@example.com",
        subject: "Re: Project Update",
        inReplyTo: "msg-001",
        threadId: "thread-001",
      });
      const compose = useMailStore.getState().composeState;
      expect(compose.mode).toBe("reply");
      expect(compose.inReplyTo).toBe("msg-001");
      expect(compose.threadId).toBe("thread-001");
    });

    it("should close compose and reset to defaults", () => {
      useMailStore.getState().openCompose("new", { to: "test@test.com" });
      useMailStore.getState().closeCompose();
      const compose = useMailStore.getState().composeState;
      expect(compose.isOpen).toBe(false);
      expect(compose.to).toBe("");
      expect(compose.mode).toBe("new");
    });

    it("should update compose fields in-place", () => {
      useMailStore.getState().openCompose("new");
      useMailStore.getState().updateComposeFields({ to: "updated@test.com", subject: "Updated" });
      const compose = useMailStore.getState().composeState;
      expect(compose.to).toBe("updated@test.com");
      expect(compose.subject).toBe("Updated");
      expect(compose.isDirty).toBe(true);
    });

    it("should set sending state", () => {
      useMailStore.getState().openCompose("new");
      useMailStore.getState().setSending(true);
      expect(useMailStore.getState().composeState.isSending).toBe(true);
      useMailStore.getState().setSending(false);
      expect(useMailStore.getState().composeState.isSending).toBe(false);
    });
  });

  describe("Error Handling", () => {
    it("should set and clear errors", () => {
      useMailStore.getState().setError("Network timeout");
      expect(useMailStore.getState().error).toBe("Network timeout");
      useMailStore.getState().setError(null);
      expect(useMailStore.getState().error).toBeNull();
    });
  });
});
