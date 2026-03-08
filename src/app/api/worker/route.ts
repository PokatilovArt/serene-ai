import { NextResponse } from "next/server";
import { processVibeCheckBatch } from "@/lib/worker";

export async function POST(req: Request) {
  const secret = process.env.WORKER_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "WORKER_SECRET not configured" },
      { status: 500 }
    );
  }

  const auth = req.headers.get("authorization");
  if (auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const processed = await processVibeCheckBatch();
  return NextResponse.json({ processed });
}
