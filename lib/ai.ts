import { SYMPTOMS } from "@/lib/constants";
import type { ConceptTag, SocraticResponse, Symptom } from "@/lib/types";

type Diagnosis = SocraticResponse & { conceptTags: ConceptTag[] };

const symptomFallbacks: Record<Symptom, Diagnosis> = {
  not_moving: {
    observation: "움직임이 없어서 전기가 오는 길과 명령이 오는 길을 나누어 살펴봐야겠어요.",
    hypothesisChoices: [
      "전기가 오는 길이 중간에 끊긴 것 같아요",
      "명령이 주황 선까지 오지 않는 것 같아요",
      "칩이 명령을 시작하지 못한 것 같아요",
    ],
    nextExperiment: "칩의 불이 켜져 있는지 본 뒤, 빨간 선과 주황 선을 손가락으로 각각 따라가 보세요.",
    confidence: "medium",
    conceptTags: ["power", "circuit"],
  },
  twitch_only: {
    observation: "서보가 움직이려 하지만 부품을 끝까지 밀 힘이 부족한 모습이에요.",
    hypothesisChoices: [
      "모터 힘이 부품 무게를 못 이기는 것 같아요",
      "팔이 길어서 끝에서 힘이 약해진 것 같아요",
      "전기가 순간적으로 부족한 것 같아요",
    ],
    nextExperiment: "팔 끝 장식을 잠깐 떼고 같은 각도를 보내 움직임을 비교해 보세요.",
    confidence: "medium",
    conceptTags: ["torque", "center_of_mass"],
  },
  wrong_direction: {
    observation: "움직임은 나오지만 우리가 예상한 쪽과 반대쪽으로 움직여요.",
    hypothesisChoices: [
      "시작 각도와 끝 각도가 바뀐 것 같아요",
      "서보혼을 반대 방향으로 끼운 것 같아요",
      "연결 막대가 축의 반대쪽을 당기는 것 같아요",
    ],
    nextExperiment: "30과 150을 한 번씩 보내고 부품이 향한 방향을 화살표로 기록해 보세요.",
    confidence: "medium",
    conceptTags: ["chip", "pivot_support_return"],
  },
  too_small: {
    observation: "서보는 돌지만 작품에서 보이는 움직임의 범위가 작아요.",
    hypothesisChoices: [
      "연결점이 축에 너무 가까운 것 같아요",
      "부품이 다른 곳에 걸리는 것 같아요",
      "무게 때문에 끝 각도까지 못 가는 것 같아요",
    ],
    nextExperiment: "전원을 끄고 손으로 천천히 움직이며 걸리는 곳이 있는지 찾아보세요.",
    confidence: "medium",
    conceptTags: ["torque", "pivot_support_return"],
  },
  no_return: {
    observation: "한쪽으로 움직이는 힘은 있지만 처음 자리로 데려오는 힘은 보이지 않아요.",
    hypothesisChoices: [
      "다시 당겨 주는 고무줄이 필요한 것 같아요",
      "회전축이 너무 꽉 끼인 것 같아요",
      "지지대가 움직여 힘이 새는 것 같아요",
    ],
    nextExperiment: "전원을 끄고 부품을 손으로 움직였다 놓아 스스로 돌아오는지 확인해 보세요.",
    confidence: "medium",
    conceptTags: ["pivot_support_return"],
  },
  sagging: {
    observation: "무거운 부분이 축에서 멀리 있어 부품이 아래쪽으로 처지는 것 같아요.",
    hypothesisChoices: [
      "무게가 끝부분에 너무 몰린 것 같아요",
      "축을 잡는 지지대가 약한 것 같아요",
      "모터 팔이 너무 길어서 힘이 약한 것 같아요",
    ],
    nextExperiment: "작품을 손가락 하나로 받쳐 균형점을 찾고, 무거운 장식을 축 가까이 옮겨 보세요.",
    confidence: "medium",
    conceptTags: ["center_of_mass", "torque"],
  },
  weird_noise: {
    observation: "서보가 힘을 많이 쓰거나 움직임이 막힐 때 나는 소리일 수 있어요.",
    hypothesisChoices: [
      "부품이 어딘가에 걸려 모터가 버티는 것 같아요",
      "여러 모터가 전기를 한꺼번에 많이 쓰는 것 같아요",
      "축이 비뚤어져 마찰이 생긴 것 같아요",
    ],
    nextExperiment: "전원을 끄고 연결 막대를 분리한 뒤 서보만 한 번 움직여 소리를 비교해 보세요.",
    confidence: "medium",
    conceptTags: ["power", "torque"],
  },
};

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["observation", "hypothesisChoices", "nextExperiment", "confidence", "conceptTags"],
  properties: {
    observation: { type: "string" },
    hypothesisChoices: {
      type: "array",
      minItems: 3,
      maxItems: 3,
      items: { type: "string" },
    },
    nextExperiment: { type: "string" },
    confidence: { type: "string", enum: ["high", "medium", "low"] },
    conceptTags: {
      type: "array",
      minItems: 1,
      maxItems: 2,
      items: {
        type: "string",
        enum: ["power", "circuit", "chip", "center_of_mass", "torque", "pivot_support_return"],
      },
    },
  },
};

function escalationInstruction(level: 0 | 1 | 2) {
  if (level === 1) {
    return "방향 힌트를 실험 문장 앞부분에 넣되 정답이나 완성된 고치는 법은 말하지 마세요.";
  }
  if (level === 2) {
    return "관찰에서 실제 원리를 짧고 구체적으로 설명하고, 그 원리를 확인할 한 가지 실험을 제시하세요.";
  }
  return "직접 답이나 고치는 법을 주지 말고, 아이가 원인을 고르고 실험하게 하세요.";
}

function extractOutputText(payload: unknown) {
  const value = payload as {
    output_text?: string;
    output?: Array<{ content?: Array<{ type?: string; text?: string }> }>;
  };
  if (value.output_text) return value.output_text;
  for (const item of value.output ?? []) {
    for (const content of item.content ?? []) {
      if (content.type === "output_text" && content.text) return content.text;
    }
  }
  return null;
}

export async function diagnose({
  symptom,
  studentText,
  photoDataUrl,
  blueprint,
  escalationLevel,
}: {
  symptom: Symptom;
  studentText?: string;
  photoDataUrl?: string;
  blueprint: string;
  escalationLevel: 0 | 1 | 2;
}): Promise<{ diagnosis: Diagnosis; usedFallback: boolean }> {
  const fallback = structuredClone(symptomFallbacks[symptom]);
  if (photoDataUrl && !process.env.OPENAI_API_KEY) {
    fallback.observation = "사진은 받았지만 연결 위치와 무게가 몰린 곳을 화면만으로 확실히 구분하기 어려워요.";
    fallback.confidence = "low";
  }
  if (escalationLevel === 1) {
    fallback.nextExperiment = `힌트: 한 번에 한 가지만 바꿔 볼까요? ${fallback.nextExperiment}`;
  }
  if (escalationLevel === 2) {
    fallback.observation = `${fallback.observation} 힘은 축에서 멀어질수록 같은 모터가 버티기 더 어려워지고, 전기와 신호는 서로 다른 길로 움직여요.`;
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return { diagnosis: fallback, usedFallback: true };

  const symptomLabel = SYMPTOMS.find((item) => item.id === symptom)?.label ?? symptom;
  const userContent: Array<Record<string, string>> = [
    {
      type: "input_text",
      text: `작품: ${blueprint}\n고른 증상: ${symptomLabel}\n학생 메모: ${studentText || "없음"}\n현재 도움 단계: ${escalationLevel}`,
    },
  ];
  if (photoDataUrl) {
    userContent.push({ type: "input_image", image_url: photoDataUrl, detail: "low" });
  }

  try {
    const apiResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-5.6",
        reasoning: { effort: "low" },
        input: [
          {
            role: "developer",
            content: [
              {
                type: "input_text",
                text: `당신은 초등 3–6학년이 판지 로봇을 만드는 수업의 소크라테스식 TA입니다. 한국어로 짧고 따뜻하게 쓰되 유아적으로 말하지 마세요. 사진이 있으면 실제로 보이는 배선, 구조, 무게 분포를 먼저 말하고 확신이 낮으면 솔직히 low로 표시하세요. 가설은 아이 말투의 서로 다른 원인 3개이며 하나는 가장 좋은 추측이어야 합니다. 개념 태그는 반드시 1–2개만 고르세요. ${escalationInstruction(escalationLevel)}`,
              },
            ],
          },
          { role: "user", content: userContent },
        ],
        text: {
          format: {
            type: "json_schema",
            name: "socratic_response",
            strict: true,
            schema,
          },
        },
      }),
    });
    if (!apiResponse.ok) throw new Error(`OpenAI request failed: ${apiResponse.status}`);
    const payload = await apiResponse.json();
    const outputText = extractOutputText(payload);
    if (!outputText) throw new Error("OpenAI response did not include output text");
    return { diagnosis: JSON.parse(outputText) as Diagnosis, usedFallback: false };
  } catch (error) {
    console.error("Maker TA OpenAI fallback:", error);
    return { diagnosis: fallback, usedFallback: true };
  }
}
