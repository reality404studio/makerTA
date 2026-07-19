import { assessDesignRisk } from "@/lib/onboarding";
import { completeGroupOnboarding, getGroup } from "@/lib/store";
import type { DesignAnswer } from "@/lib/types";
import type { Locale } from "@/lib/i18n";

const questionIds = new Set(["moving_part", "servo_position", "support", "return"]);

export async function POST(request: Request) {
  const body = (await request.json()) as {
    classId?: string;
    groupId?: string;
    groupName?: string;
    idea?: string;
    formatId?: string;
    answers?: DesignAnswer[];
    locale?: Locale;
  };
  const locale: Locale = body.locale === "en" ? "en" : "ko";
  if (!body.classId || !body.groupId || !body.groupName?.trim() || !body.idea?.trim() || !body.formatId || body.answers?.length !== 4 || body.answers.some((answer) => !questionIds.has(answer.questionId))) {
    return Response.json({ error: locale === "en" ? "Please finish all four design choices." : "설계 선택 네 가지를 모두 마쳐 주세요." }, { status: 400 });
  }
  if (!getGroup(body.groupId, body.classId)) {
    return Response.json({ error: locale === "en" ? "We could not find that group." : "모둠을 찾을 수 없어요." }, { status: 404 });
  }
  const risk = await assessDesignRisk(body.formatId, body.answers);
  const group = completeGroupOnboarding({
    classId: body.classId,
    groupId: body.groupId,
    groupName: body.groupName,
    idea: body.idea,
    formatId: body.formatId,
    answers: body.answers,
    designRisk: risk.designRisk,
  });
  if (!group) return Response.json({ error: locale === "en" ? "That mechanism is not available." : "선택한 움직임을 찾을 수 없어요." }, { status: 400 });
  return Response.json({ group, usedFallback: risk.usedFallback });
}
