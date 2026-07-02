import { auth } from "@/auth";
import { NextResponse } from "next/server";
import { gmailService } from "@/services/gmail/gmailService";

export async function GET(request: Request) {
  const session = await auth();
  const { searchParams } = new URL(request.url);
  const label = searchParams.get("label") || undefined;
  const q = searchParams.get("q") || undefined;

  try {
    const emails = await gmailService.getMessages((session as any)?.accessToken, { label, q });
    return NextResponse.json(emails);
  } catch (error: any) {
    console.error("GET /api/gmail/messages error:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch emails" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await auth();
  try {
    const payload = await request.json();
    const email = await gmailService.sendMessage((session as any)?.accessToken, payload);
    return NextResponse.json(email);
  } catch (error: any) {
    console.error("POST /api/gmail/messages error:", error);
    return NextResponse.json({ error: error.message || "Failed to send email" }, { status: 500 });
  }
}
