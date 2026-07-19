import {
  BUILD_FORMATS,
  DESIGN_QUESTION_LABELS,
  DESIGN_QUESTION_LABELS_EN,
} from "@/lib/constants";
import type { Locale } from "@/lib/i18n";
import type { DesignAnswer, DesignQuestionId } from "@/lib/types";

export const FORMAT_EN: Record<string, { mechanism: string; principle: string }> = {
  nod: { mechanism: "Nodding head", principle: "See-saw neck pivot" },
  jaw: { mechanism: "Snapping jaw", principle: "Lever jaw + rubber-band return" },
  tail: { mechanism: "Wagging tail", principle: "Direct servo-horn connection" },
  wave: { mechanism: "Waving hand", principle: "Direct rotation" },
  beak: { mechanism: "Pecking beak", principle: "Fast lever motion" },
  popup: { mechanism: "Pop-up", principle: "Crank changes rotation into up-and-down motion" },
  lid: { mechanism: "Opening lid", principle: "Hinge pivot" },
  wings: { mechanism: "Flapping wings", principle: "One servo with two links" },
};

type QuestionOption = { id: string; label: string };
export type DesignQuestion = {
  id: DesignQuestionId;
  label: string;
  options: QuestionOption[];
};

const movingPart: Record<string, [string, string]> = {
  nod: ["머리", "head"], jaw: ["아래턱", "lower jaw"], tail: ["꼬리", "tail"], wave: ["팔", "arm"],
  beak: ["위쪽 부리", "upper beak"], popup: ["위아래로 나오는 캐릭터", "pop-up character"],
  lid: ["뚜껑", "lid"], wings: ["양쪽 날개", "both wings"],
};

const supportPart: Record<string, [string, string]> = {
  nod: ["목 축과 양쪽 종이 지지대", "neck pivot and two cardboard supports"],
  jaw: ["턱 축과 양쪽 종이 지지대", "jaw pivot and two cardboard supports"],
  tail: ["몸통의 단단한 뼈대", "a firm body frame"],
  wave: ["어깨 축과 몸통 뼈대", "shoulder pivot and body frame"],
  beak: ["부리 축과 머리 뼈대", "beak pivot and head frame"],
  popup: ["옆면 레일과 바닥 뼈대", "side rails and base frame"],
  lid: ["상자 경첩과 옆면", "box hinge and side wall"],
  wings: ["몸통의 날개 축 두 개", "two wing pivots on the body"],
};

const returnPart: Record<string, [string, string]> = {
  nod: ["서보가 반대 각도로 다시 돌려요", "the servo turns back to the other angle"],
  jaw: ["고무줄이 턱을 다시 당겨요", "a rubber band pulls the jaw back"],
  tail: ["서보가 반대 각도로 다시 돌려요", "the servo turns back to the other angle"],
  wave: ["서보가 반대 각도로 다시 돌려요", "the servo turns back to the other angle"],
  beak: ["고무줄이 부리를 다시 당겨요", "a rubber band pulls the beak back"],
  popup: ["크랭크가 계속 돌아 다시 내려와요", "the crank keeps turning and brings it down"],
  lid: ["고무줄이나 중력이 뚜껑을 돌려놓아요", "a rubber band or gravity brings the lid back"],
  wings: ["서보가 반대 각도로 돌아 날개를 내려요", "the servo reverses to lower the wings"],
};

export function questionnaireFor(formatId: string, locale: Locale): DesignQuestion[] {
  const en = locale === "en";
  const labels = en ? DESIGN_QUESTION_LABELS_EN : DESIGN_QUESTION_LABELS;
  const moving = movingPart[formatId] ?? ["움직이는 장식", "moving decoration"];
  const support = supportPart[formatId] ?? ["종이 지지대", "cardboard support"];
  const returnChoice = returnPart[formatId] ?? ["서보가 반대 각도로 돌아요", "the servo turns back"];
  const unknown = en ? "I’m not sure yet" : "아직 모르겠어요";
  return [
    {
      id: "moving_part",
      label: labels.moving_part,
      options: [
        { id: "planned_part", label: moving[en ? 1 : 0] },
        { id: "whole_build", label: en ? "The whole build" : "작품 전체" },
        { id: "decoration", label: en ? "Only a decoration" : "장식만 움직여요" },
        { id: "unknown", label: unknown },
      ],
    },
    {
      id: "servo_position",
      label: labels.servo_position,
      options: [
        { id: "base_frame", label: en ? "On the fixed base frame" : "움직이지 않는 바닥 뼈대에 놓아요" },
        { id: "near_pivot", label: en ? "Beside the pivot support" : "축을 잡는 지지대 옆에 놓아요" },
        { id: "on_moving_part", label: en ? `On the ${moving[1]} that moves` : `움직이는 ${moving[0]}에 붙여요` },
        { id: "unknown", label: unknown },
      ],
    },
    {
      id: "support",
      label: labels.support,
      options: [
        { id: "planned_support", label: support[en ? 1 : 0] },
        { id: "cardboard_wall", label: en ? "Two cardboard walls" : "종이 벽 두 장" },
        { id: "none", label: en ? "Nothing—it hangs in the air" : "아무것도 없이 공중에 달아요" },
        { id: "unknown", label: unknown },
      ],
    },
    {
      id: "return",
      label: labels.return,
      options: [
        { id: "planned_return", label: returnChoice[en ? 1 : 0] },
        { id: "gravity", label: en ? "Gravity makes it fall back" : "중력으로 다시 떨어져요" },
        { id: "none", label: en ? "Nothing brings it back" : "돌아오게 하는 것은 따로 없어요" },
        { id: "unknown", label: unknown },
      ],
    },
  ];
}

function extractOutputText(payload: unknown) {
  const value = payload as { output_text?: string; output?: Array<{ content?: Array<{ type?: string; text?: string }> }> };
  if (value.output_text) return value.output_text;
  for (const item of value.output ?? []) for (const content of item.content ?? []) {
    if (content.type === "output_text" && content.text) return content.text;
  }
  return null;
}

function fallbackFormats(idea: string) {
  const normalized = idea.toLowerCase();
  if (/용|dragon/.test(normalized)) return ["jaw", "wings"] as const;
  if (/새|bird|닭|chicken/.test(normalized)) return ["beak", "wings"] as const;
  if (/상자|box|괴물|monster/.test(normalized)) return ["jaw", "lid"] as const;
  if (/고양이|강아지|cat|dog/.test(normalized)) return ["tail", "nod"] as const;
  return ["jaw", "wave"] as const;
}

function fallbackQuestion(idea: string, ids: readonly [string, string], locale: Locale) {
  const first = BUILD_FORMATS.find((format) => format.id === ids[0])!;
  const second = BUILD_FORMATS.find((format) => format.id === ids[1])!;
  const ideaLabel = idea.trim().replace(/[!！?.。]+$/g, "").replace(/(이요|요)$/u, "").trim() || idea.trim();
  return locale === "en"
    ? `Should your ${ideaLabel} use a ${FORMAT_EN[first.id].mechanism.toLowerCase()}, or ${FORMAT_EN[second.id].mechanism.toLowerCase()}?`
    : `${ideaLabel}의 움직임은 ${first.mechanism}일까요, ${second.mechanism}일까요?`;
}

export async function suggestMechanisms(idea: string, locale: Locale) {
  const fallbackIds = fallbackFormats(idea);
  const fallback = { formatIds: [...fallbackIds], question: fallbackQuestion(idea, fallbackIds, locale), usedFallback: true };
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return fallback;
  const ids = BUILD_FORMATS.map((format) => format.id);
  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gpt-5.6",
        reasoning: { effort: "low" },
        input: [
          {
            role: "developer",
            content: [{
              type: "input_text",
              text: `Choose exactly two mechanisms from the supplied eight formats that best express an elementary student’s build idea. The one-line question must use the child’s own creature/object terms and contrast the two visible motions. Do not correct, improve, judge, or gate the idea. Respond in ${locale === "en" ? "English" : "Korean"}.`,
            }],
          },
          {
            role: "user",
            content: [{ type: "input_text", text: `Idea: ${idea}\nFormats: ${JSON.stringify(BUILD_FORMATS.map(({ id, mechanism, principle, difficulty }) => ({ id, mechanism, principle, difficulty })))}` }],
          },
        ],
        text: {
          format: {
            type: "json_schema",
            name: "mechanism_suggestions",
            strict: true,
            schema: {
              type: "object",
              additionalProperties: false,
              required: ["formatIds", "question"],
              properties: {
                formatIds: { type: "array", minItems: 2, maxItems: 2, uniqueItems: true, items: { type: "string", enum: ids } },
                question: { type: "string" },
              },
            },
          },
        },
      }),
    });
    if (!response.ok) throw new Error(`OpenAI request failed: ${response.status}`);
    const text = extractOutputText(await response.json());
    if (!text) throw new Error("Missing structured output");
    const result = JSON.parse(text) as { formatIds: string[]; question: string };
    if (result.formatIds.length !== 2 || new Set(result.formatIds).size !== 2 || result.formatIds.some((id) => !ids.includes(id))) throw new Error("Invalid format ids");
    return { ...result, usedFallback: false };
  } catch (error) {
    console.error("Maker TA onboarding fallback:", error);
    return fallback;
  }
}

export function ruleBasedDesignRisk(answers: DesignAnswer[]) {
  const unknowns = answers.filter((answer) => answer.unknown).length;
  const inconsistent = answers.some((answer) =>
    (answer.questionId === "servo_position" && answer.answerId === "on_moving_part") ||
    (answer.questionId === "support" && answer.answerId === "none") ||
    (answer.questionId === "return" && answer.answerId === "none"),
  );
  return unknowns >= 2 || inconsistent;
}

export async function assessDesignRisk(formatId: string, answers: DesignAnswer[]) {
  const ruleRisk = ruleBasedDesignRisk(answers);
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return { designRisk: ruleRisk, usedFallback: true };
  const format = BUILD_FORMATS.find((candidate) => candidate.id === formatId);
  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gpt-5.6",
        reasoning: { effort: "low" },
        input: [{
          role: "developer",
          content: [{
            type: "input_text",
            text: "Silently assess whether this prediction record is likely to meet an early mechanical wall. Mark risk when two or more answers are unknown or when the answers are plainly inconsistent with the chosen mechanism. This is not feedback: do not fix, critique, or add advice.",
          }],
        }, {
          role: "user",
          content: [{ type: "input_text", text: JSON.stringify({ format, answers }) }],
        }],
        text: {
          format: {
            type: "json_schema",
            name: "design_risk",
            strict: true,
            schema: {
              type: "object",
              additionalProperties: false,
              required: ["designRisk"],
              properties: { designRisk: { type: "boolean" } },
            },
          },
        },
      }),
    });
    if (!response.ok) throw new Error(`OpenAI request failed: ${response.status}`);
    const text = extractOutputText(await response.json());
    if (!text) throw new Error("Missing structured output");
    const result = JSON.parse(text) as { designRisk: boolean };
    return { designRisk: ruleRisk || result.designRisk, usedFallback: false };
  } catch (error) {
    console.error("Maker TA design-risk fallback:", error);
    return { designRisk: ruleRisk, usedFallback: true };
  }
}
