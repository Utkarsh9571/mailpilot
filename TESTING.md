# MailPilot Quality Assurance & Testing Guide

This guide details the verification check-list to validate the functional capabilities of **MailPilot** (both in real Gmail connection mode and offline Mock Mode simulation).

---

## 1. Authentication Checkpoints

### Scenario A: Mock Mode Auth
1. Ensure `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET` are not set in `.env.local` (or `MOCK_MODE=true` is set).
2. Start the app and load `http://localhost:3000`.
3. Click the **Connect Account** button in the lower-left footer.
4. Input any username/password (credentials are mocked) and click Login.
5. **Expected Outcome**: The dashboard loads showing a default mock inbox with mock emails from "Sarah Jenkins" and "David Chen". A warning badge *"Running in Mock Mode"* is visible in the user menu.

### Scenario B: Real Google OAuth2
1. Ensure all environment variables in `.env.local` are configured correctly.
2. Load the landing page and click **Connect Account**.
3. **Expected Outcome**: Redirected to the Google Accounts OAuth consent screen showing permissions requests for Gmail Readonly, Send, and Modify scopes.
4. Log in and authorize.
5. **Expected Outcome**: Redirected back to the `/inbox` dashboard showing your real personal email messages.

---

## 2. AI Assistant UI Control (Natural Language)

Activate the right-hand **CopilotKit** chat sidebar by typing or voicing commands.

### Test 1: Navigation
*   **Prompt**: *"Go to sent folder"* or *"Show sent mail"*
*   **Expected UI Update**: The URL path changes to `/sent`, the store active view updates to `sent`, and the message list updates. The activity log inside the sidebar shows a success entry.
*   **Prompt**: *"Go back to inbox"*
*   **Expected UI Update**: URL transitions back to `/inbox`, list re-renders.

### Test 2: Compose Sheet Population
*   **Prompt**: *"Compose a new email to test@example.com with subject 'Hiring Update' and body 'Welcome to the team!'"*
*   **Expected UI Update**: The compose modal drawer visibly slides open in the bottom-right corner. The `To`, `Subject`, and body fields are pre-populated with the exact details.

### Test 3: Human-in-the-Loop Confirmation Gate (Bonus +5 pts)
*   **Prompt**: *"Send this email"* or *"Send it"* (while draft composer is open).
*   **Expected UI Update**: The AI is blocked and triggers a confirmation alert. A secure modal dialog pops open in the center of the screen stating: *"Approve AI Assistant Action? Send email to test@example.com..."*.
*   -   **Action**: Click **Cancel**.
    -   **Expected UI Update**: Dialog closes. Draft is preserved and not sent.
*   -   **Action**: Click **Approve**.
    -   **Expected UI Update**: The dialog closes. A Sonner loading toast *"Sending email..."* appears, followed by a green *"Email sent successfully!"* toast. The draft modal closes.

### Test 4: Dynamic List Filtering
*   **Prompt**: *"Show only unread emails"* or *"Filter unread messages"*
*   **Expected UI Update**: The top filter bar indicates `"Unread Only"` active state. The list displays only items possessing the `UNREAD` label.
*   **Prompt**: *"Clear all filters"* or *"Reset filters"*
*   **Expected UI Update**: Filters are cleared, listing full view items.

### Test 5: Global Text Search
*   **Prompt**: *"Search for reschedule"* or *"Find the email about meeting"*
*   **Expected UI Update**: The search input in the header fills in with the keyword, and the list updates to filter messages matching the query.

### Test 6: Context-Aware Email Details & Reply (Bonus +5 pts)
1.  Click on any email in the list to open it (or prompt AI: *"Open the latest email"*).
2.  Once details are rendered on the right pane:
3.  **Prompt**: *"Reply to this saying I will review it today"*
4.  **Expected UI Update**: The compose modal opens. The recipient is preset to the sender of the open email, the subject is prefixed with `"Re: "`, and the body text is populated with *"I will review it today"*.

---

## 3. Real-Time Sync & Auto-Reply Simulator

This test demonstrates the live push notification loop:

1.  Open compose and send an email to any dummy address (e.g. `john@example.com`).
2.  Make sure you are on the **Inbox** page.
3.  Wait **4 seconds**.
4.  **Expected Outcome**: 
    -   A new simulated mail object (`"Re: [Your Subject]"`) is appended to the top of the list database on the server.
    -   The Server-Sent Events (SSE) channel pushes a message.
    -   The client logs the update and triggers a green success toast *"Inbox synced!"*.
    -   The inbox list re-renders silently in the background showing the new unread email from John, without any manual page refresh.

---

## 4. Mobile Layout & Responsiveness (Bonus +2 pts)

1. Open browser developer tools and select mobile preview (widths < 768px).
2. **Expected Outcome**:
   - The navigation sidebar is collapsable or slides off-canvas.
   - The double-column layout switches to single-column.
   - You see only the mail thread listing.
   - Clicking an email row slides the detail view into full-screen focus, displaying a **Back** icon in the toolbar.
   - Clicking the back button slides the detail view away, returning focus to the mail list.
