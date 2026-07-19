import { BADGE_ARCHETYPES, BADGE_ARCHETYPES_EN } from "@/lib/constants";
import { applyGeneratedBadges, generateBadges, getState } from "@/lib/store";
import type { Locale } from "@/lib/i18n";

type GeneratedBadge = {
  groupId: string;
  archetype: string;
  evidence: string;
  nextChallenge: string;
};

function extractOutputText(payload: unknown) {
  const value = payload as { output_text?: string; output?: Array<{ content?: Array<{ type?: string; text?: string }> }> };
  if (value.output_text) return value.output_text;
  for (const item of value.output ?? []) {
    for (const content of item.content ?? []) {
      if (content.type === "output_text" && content.text) return content.text;
    }
  }
  return null;
}

function badgeSchema(locale: Locale, groupIds: string[]) {
  return {
    type: "object",
    additionalProperties: false,
    required: ["badges"],
    properties: {
      badges: {
        type: "array",
        minItems: groupIds.length,
        maxItems: groupIds.length,
        items: {
          type: "object",
          additionalProperties: false,
          required: ["groupId", "archetype", "evidence", "nextChallenge"],
          properties: {
            groupId: { type: "string", enum: groupIds },
            archetype: { type: "string", enum: locale === "en" ? BADGE_ARCHETYPES_EN : BADGE_ARCHETYPES },
            evidence: { type: "string" },
            nextChallenge: { type: "string" },
          },
        },
      },
    },
  };
}

async function generateModelBadges(locale: Locale, classId?: string): Promise<GeneratedBadge[]> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY is not configured");
  const state = getState(classId);
  if (!state) throw new Error("Class not found");
  const groupIds = state.groups.map((group) => group.groupId);
  const logs = state.groups.map((group) => ({
    groupId: group.groupId,
    blueprint: group.blueprint,
    interactions: state.interactions
      .filter((interaction) => interaction.groupId === group.groupId)
      .map((interaction) => ({
        symptom: interaction.symptom,
        chosenHypothesis: typeof interaction.selectedHypothesis === "number"
          ? interaction.aiResponse.hypothesisChoices[interaction.selectedHypothesis]
          : interaction.selectedHypothesis,
        experimentResult: interaction.experimentResult,
        escalationLevel: interaction.escalationLevel,
        studentText: locale === "en" ? interaction.studentTextEn ?? interaction.studentText : interaction.studentText,
      })),
  }));
  const archetypes = locale === "en" ? BADGE_ARCHETYPES_EN : BADGE_ARCHETYPES;
  const prompt = locale === "en"
    ? `Create a “today-type” badge for each of the ${state.groups.length} maker groups. Pick archetypes only from: ${archetypes.join(", ")}. Evidence must cite one specific logged student action or experiment result—never a generic compliment, trait, or summary. Treat the badge as something observed today, never a permanent personality label. Keep each field short and natural for grades 3–6. If a group has no logs, explicitly say that its first concrete action is choosing the first experiment question.`
    : `${state.groups.length}개 메이커 모둠마다 “오늘의 유형” 배지를 만드세요. 유형은 다음 목록에서만 고르세요: ${archetypes.join(", ")}. evidence는 반드시 기록에 있는 구체적인 학생 행동이나 실험 결과 하나를 인용해야 하며, 일반적인 칭찬·성격 묘사·요약은 금지합니다. 영구적인 성격표가 아니라 오늘 관찰된 유형으로 표현하세요. 각 필드는 초등 3–6학년에게 자연스럽고 짧게 쓰세요. 기록이 없는 모둠은 첫 실험 질문을 고르는 것이 첫 구체적 행동임을 명시하세요.`;

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "gpt-5.6",
      reasoning: { effort: "low" },
      input: [
        { role: "developer", content: [{ type: "input_text", text: prompt }] },
        { role: "user", content: [{ type: "input_text", text: JSON.stringify(logs) }] },
      ],
      text: { format: { type: "json_schema", name: "maker_badges", strict: true, schema: badgeSchema(locale, groupIds) } },
    }),
  });
  if (!response.ok) throw new Error(`OpenAI badge request failed: ${response.status}`);
  const outputText = extractOutputText(await response.json());
  if (!outputText) throw new Error("OpenAI badge response did not include output text");
  const badges = (JSON.parse(outputText) as { badges: GeneratedBadge[] }).badges;
  const ids = new Set(badges.map((badge) => badge.groupId));
  if (badges.length !== state.groups.length || ids.size !== state.groups.length || state.groups.some((group) => !ids.has(group.groupId))) {
    throw new Error("OpenAI badge response did not cover every group exactly once");
  }
  return badges;
}

export async function POST(request: Request) {
  let locale: Locale = "ko";
  let classId: string | undefined;
  try {
    const body = await request.json() as { locale?: Locale; classId?: string };
    locale = body.locale === "en" ? "en" : "ko";
    classId = body.classId;
  } catch {
    // The legacy empty request body remains valid and defaults to Korean.
  }
  if (!process.env.OPENAI_API_KEY) {
    return Response.json({ badges: generateBadges(classId), usedFallback: true });
  }
  try {
    const generated = await generateModelBadges(locale, classId);
    return Response.json({ badges: applyGeneratedBadges(generated, classId), usedFallback: false });
  } catch (error) {
    console.error("Maker TA badge fallback:", error);
    return Response.json({ badges: generateBadges(classId), usedFallback: true });
  }
}
