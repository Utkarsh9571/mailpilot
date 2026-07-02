export interface ComposeEmailPayload {
  to: string;
  cc?: string;
  subject?: string;
  body?: string;
}

export interface SendEmailPayload {
  confirm?: boolean;
}

export interface OpenEmailPayload {
  emailId?: string;
  fromSender?: string;
  position?: "latest" | "oldest" | string;
}

export interface ReplyToEmailPayload {
  emailId?: string;
  body?: string;
}

export interface FilterEmailsPayload {
  from?: string;
  after?: string;
  before?: string;
  subject?: string;
  hasAttachment?: boolean;
  isUnread?: boolean;
}

export interface SearchEmailsPayload {
  query: string;
}

export interface ArchiveEmailPayload {
  emailId?: string;
}

export interface NavigateToPayload {
  view: "inbox" | "sent" | "compose";
}

export type ActionPayload =
  | { action: "compose_email"; payload: ComposeEmailPayload }
  | { action: "send_email"; payload: SendEmailPayload }
  | { action: "open_email"; payload: OpenEmailPayload }
  | { action: "reply_to_email"; payload: ReplyToEmailPayload }
  | { action: "filter_emails"; payload: FilterEmailsPayload }
  | { action: "search_emails"; payload: SearchEmailsPayload }
  | { action: "archive_email"; payload: ArchiveEmailPayload }
  | { action: "navigate_to"; payload: NavigateToPayload };
