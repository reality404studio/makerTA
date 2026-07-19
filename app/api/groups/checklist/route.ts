import { updateGroupChecklist } from "@/lib/store";
import type { BuildChecklist } from "@/lib/types";

export async function POST(request: Request) {
  const body = (await request.json()) as { classId?: string; groupId?: string; checklist?: BuildChecklist };
  if (!body.classId || !body.groupId || !body.checklist) {
    return Response.json({ error: "체크 기록을 확인해 주세요." }, { status: 400 });
  }
  const checklist = {
    designConfirmed: Boolean(body.checklist.designConfirmed),
    wiringConnected: Boolean(body.checklist.wiringConnected),
    structureBuilt: Boolean(body.checklist.structureBuilt),
  };
  const group = updateGroupChecklist(body.classId, body.groupId, checklist);
  if (!group) return Response.json({ error: "모둠을 찾을 수 없어요." }, { status: 404 });
  return Response.json({ group });
}
