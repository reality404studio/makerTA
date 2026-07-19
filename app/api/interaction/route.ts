import { updateInteraction } from "@/lib/store";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    classId?: string;
    interactionId?: string;
    selectedHypothesis?: number | "dont_know";
    experimentResult?: "worked" | "failed";
  };
  if (!body.interactionId) {
    return Response.json({ error: "기록을 찾을 수 없어요." }, { status: 400 });
  }
  const update = body.experimentResult
    ? { experimentResult: body.experimentResult }
    : { selectedHypothesis: body.selectedHypothesis };
  const interaction = updateInteraction(body.interactionId, update, body.classId);
  if (!interaction) return Response.json({ error: "기록을 찾을 수 없어요." }, { status: 404 });
  return Response.json({ interaction });
}
