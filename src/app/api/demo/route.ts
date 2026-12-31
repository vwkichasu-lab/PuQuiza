import { NextResponse } from "next/server";
import { getWorkspace, saveWorkspace, publishWorkspace, startSitting, resumeSitting, saveAnswer, submitSitting, listResults, markAnswer } from "@/lib/demo-service";
import type { Workspace } from "@/data/demo-workspace";
import type { AnswerValue } from "@/types/quiz";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  if (process.env.PUIT_LOCAL_DEMO !== "1" || process.env.VERCEL)
    return NextResponse.json({error: "Local demonstration is disabled."}, {status: 503});
  try {
    const body = await request.json();
    switch (body.action) {
      case "workspace": return NextResponse.json(await getWorkspace());
      case "save-workspace": return NextResponse.json(await saveWorkspace(body.data as Workspace));
      case "publish": return NextResponse.json(await publishWorkspace(body.data as Workspace));
      case "start": return NextResponse.json(await startSitting(String(body.studentId), String(body.name ?? "")));
      case "resume": return NextResponse.json(await resumeSitting(String(body.id)));
      case "answer":
        await saveAnswer(String(body.id), String(body.questionId), body.value as AnswerValue);
        return NextResponse.json({saved: true});
      case "finish": return NextResponse.json(await submitSitting(String(body.id)));
      case "mark": return NextResponse.json(await markAnswer(String(body.id), String(body.questionId), Number(body.mark)));
      case "results": return NextResponse.json(await listResults());
      default: return NextResponse.json({error: "Unknown action."}, {status: 400});
    }
  } catch (error) {
    return NextResponse.json({error: error instanceof Error ? error.message : "Request failed."}, {status: 400});
  }
}
