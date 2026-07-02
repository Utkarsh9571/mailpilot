import { NextResponse } from "next/server";
import { broadcastMailSync } from "@/services/gmail/gmailService";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Google Cloud Pub/Sub pushes base64-encoded payloads inside message.data
    if (body.message?.data) {
      try {
        const decoded = Buffer.from(body.message.data, "base64").toString("utf-8");
        const parsed = JSON.parse(decoded);
        console.log("Received Gmail Pub/Sub push notification:", parsed);
      } catch (e) {
        console.warn("Could not decode Pub/Sub payload as JSON (might be test message):", e);
      }

      // Broadcast new mail arrival to all active SSE streams
      broadcastMailSync();
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Webhook processing error:", error);
    // Acknowledge request with 200 so Pub/Sub does not keep retrying failed deliveries
    return NextResponse.json({ success: false, error: error.message }, { status: 200 });
  }
}
