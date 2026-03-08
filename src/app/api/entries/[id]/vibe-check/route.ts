import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AiResponseStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { getAuthenticatedUser, unauthorizedResponse } from "@/lib/auth-guard";
import { AI_RESPONSE_MAX_LENGTH } from "@/lib/config";

const saveSchema = z.object({
  aiResponse: z.string().min(1).max(AI_RESPONSE_MAX_LENGTH),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  const { id } = await params;

  const entry = await db.journalEntry.findFirst({
    where: { id, userId: user.id },
  });

  if (!entry) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = saveSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const updated = await db.journalEntry.update({
    where: { id },
    data: {
      aiResponse: parsed.data.aiResponse,
      aiResponseStatus: AiResponseStatus.COMPLETED,
      aiRetryCount: { increment: 1 },
    },
  });

  return NextResponse.json(updated);
}
