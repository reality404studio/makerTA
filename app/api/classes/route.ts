import { TEACHER_CALL_OPTIONS } from "@/lib/constants";
import { createClass } from "@/lib/store";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    groupCount?: number;
    includeLesson1?: boolean;
    teacherCallMinutes?: number;
  };
  if (!Number.isInteger(body.groupCount) || !body.groupCount || body.groupCount < 2 || body.groupCount > 12) {
    return Response.json({ error: "모둠 수는 2개부터 12개까지 선택해 주세요." }, { status: 400 });
  }
  if (!body.teacherCallMinutes || !TEACHER_CALL_OPTIONS.includes(body.teacherCallMinutes as (typeof TEACHER_CALL_OPTIONS)[number])) {
    return Response.json({ error: "교사 호출 기준을 확인해 주세요." }, { status: 400 });
  }
  const state = createClass({
    groupCount: body.groupCount,
    includeLesson1: Boolean(body.includeLesson1),
    teacherCallMinutes: body.teacherCallMinutes,
  });
  return Response.json({ state });
}
