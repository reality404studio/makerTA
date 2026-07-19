import { getGroup } from "@/lib/store";
import { suggestMechanisms } from "@/lib/onboarding";
import type { Locale } from "@/lib/i18n";

export async function POST(request: Request) {
  const body = (await request.json()) as { classId?: string; groupId?: string; idea?: string; locale?: Locale };
  const locale: Locale = body.locale === "en" ? "en" : "ko";
  if (!body.classId || !body.groupId || !body.idea?.trim()) {
    return Response.json({ error: locale === "en" ? "Tell us what you want to build." : "만들고 싶은 것을 알려 주세요." }, { status: 400 });
  }
  if (!getGroup(body.groupId, body.classId)) {
    return Response.json({ error: locale === "en" ? "We could not find that group." : "모둠을 찾을 수 없어요." }, { status: 404 });
  }
  return Response.json(await suggestMechanisms(body.idea.trim(), locale));
}
