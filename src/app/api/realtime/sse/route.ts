import { NextRequest } from "next/server";
import { addSseClient, removeSseClient } from "@/services/gmail/gmailService";

export async function GET(req: NextRequest) {
  const clientId = Math.random().toString(36).substring(7);
  let controller: ReadableStreamDefaultController | null = null;

  const stream = new ReadableStream({
    start(c) {
      controller = c;
      // Send initial connect signal
      c.enqueue("event: connected\ndata: ok\n\n");
    },
    cancel() {
      removeSseClient(clientId);
    },
  });

  const send = (data: string) => {
    if (controller) {
      try {
        controller.enqueue(`event: mail_sync\ndata: ${data}\n\n`);
      } catch (e) {
        console.error("SSE enqueue error", e);
      }
    }
  };

  addSseClient(clientId, send);

  // Keep-alive heartbeat interval (every 30 seconds)
  const intervalId = setInterval(() => {
    if (controller) {
      try {
        controller.enqueue(":\n\n");
      } catch (e) {
        clearInterval(intervalId);
        removeSseClient(clientId);
      }
    }
  }, 30000);

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      "Connection": "keep-alive",
    },
  });
}
