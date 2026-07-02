import { auth } from "@/auth";
import { NextResponse } from "next/server";
import { gmailService } from "@/services/gmail/gmailService";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  const { id } = await params;

  try {
    const email = await gmailService.getMessageDetails((session as any)?.accessToken, id);
    return NextResponse.json(email);
  } catch (error: any) {
    console.error(`GET /api/gmail/messages/${id} error:`, error);
    return NextResponse.json({ error: error.message || "Failed to fetch email details" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  const { id } = await params;

  try {
    const { addLabelIds = [], removeLabelIds = [] } = await request.json();
    await gmailService.updateMessageLabels(
      (session as any)?.accessToken,
      id,
      addLabelIds,
      removeLabelIds
    );
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error(`PATCH /api/gmail/messages/${id} error:`, error);
    return NextResponse.json({ error: error.message || "Failed to update labels" }, { status: 500 });
  }
}
