# MailPilot Setup Instructions

This guide provides step-by-step instructions to configure Google OAuth, Gmail API access, Server-Sent Events (SSE) real-time subscriptions, and AI adapters to run **MailPilot** in live integration mode.

---

## 1. Google Cloud Console Configuration

To connect the application to real Gmail accounts, you must create a project and configure OAuth credentials in the [Google Cloud Console](https://console.cloud.google.com/).

### Step 1: Create a New Project
1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Click the project dropdown in the top navigation bar and select **New Project**.
3. Name your project (e.g., `MailPilot-Client`) and click **Create**.

### Step 2: Enable Required APIs
1. In the left navigation menu, go to **APIs & Services** > **Library**.
2. Search for **Gmail API**, click it, and select **Enable**.
3. (Optional for Realtime Sync) Search for **Cloud Pub/Sub API**, click it, and select **Enable**.

### Step 3: Configure the OAuth Consent Screen
1. Go to **APIs & Services** > **OAuth Consent Screen**.
2. Select **External** (if using a general Google account) and click **Create**.
3. Fill in the **App Information**:
   - **App Name**: `MailPilot`
   - **User Support Email**: Select your email.
   - **Developer Contact Information**: Enter your email.
4. Click **Save and Continue**.
5. On the **Scopes** step, click **Add or Remove Scopes** and add the following scopes manually:
   - `https://www.googleapis.com/auth/gmail.readonly` (to retrieve threads, snippets, and bodies)
   - `https://www.googleapis.com/auth/gmail.send` (to send outgoing drafts and replies)
   - `https://www.googleapis.com/auth/gmail.modify` (to mark emails read/unread or archive them)
6. Click **Save and Continue**.
7. On the **Test Users** step, click **Add Users** and enter the Gmail address you plan to test with. (Since the app is in "Testing" status, only registered test users can authenticate).
8. Click **Save and Continue** and select **Back to Dashboard**.

### Step 4: Create OAuth 2.0 Client Credentials
1. Go to **APIs & Services** > **Credentials**.
2. Click **Create Credentials** at the top and select **OAuth Client ID**.
3. Choose **Web Application** as the application type.
4. **Name**: `MailPilot Client`
5. **Authorized JavaScript Origins**:
   - Add: `http://localhost:3000`
   - Add your production Vercel URL (e.g., `https://mailpilot-example.vercel.app`)
6. **Authorized Redirect URIs**:
   - Add: `http://localhost:3000/api/auth/callback/google`
   - Add your production callback URL (e.g., `https://mailpilot-example.vercel.app/api/auth/callback/google`)
7. Click **Create**.
8. Copy the generated **Client ID** and **Client Secret**. Paste these into your `.env.local` file (see details below).

---

## 2. Gemini AI Configuration

To enable the AI co-pilot chat sidebar and tool execution handlers:
1. Go to the [Google AI Studio](https://aistudio.google.com/).
2. Click **Get API Key**.
3. Select **Create API Key in New Project** or bind to an existing one.
4. Copy the generated Key and paste it as `GEMINI_API_KEY` in your `.env.local` file.

---

## 3. Real-Time Sync Setup (Cloud Pub/Sub Webhooks)

To configure instant message updates without page refreshes, bind Gmail mailbox changes to a webhook:

### Step 1: Create a Pub/Sub Topic
1. Go to the [Google Cloud Pub/Sub console](https://console.cloud.google.com/cloudpubsub/).
2. Select your project, click **Topics**, and select **Create Topic**.
3. Set the **Topic ID** to `gmail-sync-notifications`.
4. Leave other settings as default and click **Create Topic**.
5. Under the Permissions tab, click **Grant Access**:
   - **New Principal**: `gmail-api-push@system.gserviceaccount.com`
   - **Role**: `Pub/Sub Publisher`
   - Click **Save**. (This authorizes Google to push mailbox updates to your topic).

### Step 2: Create a Webhook Subscription
1. Inside your `gmail-sync-notifications` Topic page, click the **Subscriptions** tab at the bottom and select **Create Subscription**.
2. **Subscription ID**: `mailpilot-webhook-sub`
3. **Delivery Type**: Select **Push**.
4. **Endpoint URL**: Enter your deployed application's webhook listener endpoint:
   `https://<your-vercel-domain>.vercel.app/api/realtime/webhook`
5. Click **Create**.

### Step 3: Run mailbox watch
The application automatically starts listening for notifications when the webhook is configured. Ensure you register the mailbox hook by calling `watch` via the API.

---

## 4. Environment Variables Configuration

Create a file named `.env.local` in the project root and add the following values:

```env
# NextAuth settings
AUTH_SECRET="generate-a-secure-32-byte-hex-string-for-prod"

# Google OAuth2 Client Keys
AUTH_GOOGLE_ID="your-google-oauth-client-id-here"
AUTH_GOOGLE_SECRET="your-google-oauth-client-secret-here"

# Gemini LLM API Key
GEMINI_API_KEY="your-gemini-api-key-here"

# Deployment target URL
NEXTAUTH_URL="http://localhost:3000"

# Optional: Run app in simulated mockup mode (no real credentials needed)
# Set to 'false' to force real Google auth and Gmail APIs
MOCK_MODE=false
```

---

## 5. Running the Application

### Local Development
1. Clone the repository and navigate to the directory:
   ```bash
   cd mailpilot
   ```
2. Install the node dependencies:
   ```bash
   npm install
   ```
3. Run the Next.js development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.
5. If running in **Mock Mode** (`MOCK_MODE=true` or credentials left blank), click **Connect Account** and type any username/password to login immediately to the simulator dashboard.
