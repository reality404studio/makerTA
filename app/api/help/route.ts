import { diagnose } from "@/lib/ai";
import { addInteraction, escalationFor, getGroup } from "@/lib/store";
import type { ConceptTag, Interaction, Symptom } from "@/lib/types";
import type { Locale } from "@/lib/i18n";

const validSymptoms = new Set<Symptom>([
  "not_moving",
  "twitch_only",
  "wrong_direction",
  "too_small",
  "no_return",
  "sagging",
  "weird_noise",
]);

const conceptForSymptom: Record<Symptom, ConceptTag> = {
  not_moving: "power",
  twitch_only: "torque",
  wrong_direction: "chip",
  too_small: "torque",
  no_return: "pivot_support_return",
  sagging: "center_of_mass",
  weird_noise: "power",
};

export async function POST(request: Request) {
  const body = (await request.json()) as {
    classId?: string;
    groupId?: string;
    symptom?: Symptom;
    studentText?: string;
    photoDataUrl?: string;
    locale?: Locale;
  };
  const locale: Locale = body.locale === "en" ? "en" : "ko";
  if (!body.groupId || !body.symptom || !validSymptoms.has(body.symptom)) {
    return Response.json({ error: locale === "en" ? "Please check the help request." : "도움 요청 내용을 확인해 주세요." }, { status: 400 });
  }
  const group = getGroup(body.groupId, body.classId);
  if (!group) return Response.json({ error: locale === "en" ? "We could not find that group." : "모둠을 찾을 수 없어요." }, { status: 404 });

  const likelyConcept = group.activeConcept ?? conceptForSymptom[body.symptom];
  const escalationLevel = escalationFor(body.groupId, likelyConcept, body.classId);
  const { diagnosis, usedFallback, promptContext } = await diagnose({
    symptom: body.symptom,
    studentText: body.studentText,
    photoDataUrl: body.photoDataUrl,
    blueprint: group.blueprint,
    designSpec: group.designSpec,
    checklist: group.checklist,
    activeConcept: group.activeConcept,
    escalationLevel,
    locale,
  });
  const interaction: Interaction = {
    id: crypto.randomUUID(),
    groupId: body.groupId,
    timestamp: new Date().toISOString(),
    symptom: body.symptom,
    ...(body.studentText ? { studentText: body.studentText } : {}),
    ...(body.photoDataUrl ? { photoUrl: body.photoDataUrl } : {}),
    aiResponse: {
      observation: diagnosis.observation,
      hypothesisChoices: diagnosis.hypothesisChoices,
      nextExperiment: diagnosis.nextExperiment,
      confidence: diagnosis.confidence,
    },
    conceptTags: diagnosis.conceptTags,
    resolved: false,
    escalationLevel,
  };
  addInteraction(interaction, body.classId);
  return Response.json({ interaction, usedFallback, promptContext });
}
