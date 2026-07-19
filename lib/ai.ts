import { SYMPTOMS } from "@/lib/constants";
import { blueprintLabel, SYMPTOM_LABELS_I18N, type Locale } from "@/lib/i18n";
import type { BuildChecklist, ConceptTag, DesignSpec, SocraticResponse, Symptom } from "@/lib/types";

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

const symptomFallbacksEn: Record<Symptom, Diagnosis> = {
  not_moving: {
    observation: "There is no movement, so let’s inspect the power path and the command path separately.",
    hypothesisChoices: ["The power path may be broken", "The command may not reach the orange wire", "The chip may not be starting the command"],
    nextExperiment: "Check whether the chip light is on, then trace the red and orange wires separately with your finger.",
    confidence: "medium", conceptTags: ["power", "circuit"],
  },
  twitch_only: {
    observation: "The servo tries to move, but it may not have enough force to push the part all the way.",
    hypothesisChoices: ["The part may be too heavy for the motor", "The long arm may weaken the force at the end", "There may not be enough power for a moment"],
    nextExperiment: "Temporarily remove the decoration at the end and send the same angle again.",
    confidence: "medium", conceptTags: ["torque", "center_of_mass"],
  },
  wrong_direction: {
    observation: "The mechanism moves, but it turns the opposite way from what you expected.",
    hypothesisChoices: ["The start and end angles may be swapped", "The servo horn may face the opposite way", "The linkage may pull from the other side of the pivot"],
    nextExperiment: "Send 30 and then 150, and draw an arrow for the direction the part moves each time.",
    confidence: "medium", conceptTags: ["chip", "pivot_support_return"],
  },
  too_small: {
    observation: "The servo turns, but the movement you can see in the build is very small.",
    hypothesisChoices: ["The connection point may be too close to the pivot", "The part may be catching on something", "The weight may stop it before the end angle"],
    nextExperiment: "Turn the power off and move the part slowly by hand to find where it catches.",
    confidence: "medium", conceptTags: ["torque", "pivot_support_return"],
  },
  no_return: {
    observation: "There is force moving it one way, but no visible force bringing it back to the start.",
    hypothesisChoices: ["It may need a rubber band to pull it back", "The pivot may be too tight", "The support may move and let the force escape"],
    nextExperiment: "Turn the power off, move the part by hand, and let go to see whether it returns by itself.",
    confidence: "medium", conceptTags: ["pivot_support_return"],
  },
  sagging: {
    observation: "A heavy part is far from the pivot, so the mechanism appears to sag downward.",
    hypothesisChoices: ["Too much weight may be gathered at the end", "The support holding the pivot may be weak", "The motor arm may be too long to stay strong"],
    nextExperiment: "Balance the build on one finger, then move the heaviest decoration closer to the pivot.",
    confidence: "medium", conceptTags: ["center_of_mass", "torque"],
  },
  weird_noise: {
    observation: "That sound can happen when the servo works too hard or when the mechanism is blocked.",
    hypothesisChoices: ["A part may be stuck while the motor keeps pushing", "Several motors may be using too much power together", "A crooked pivot may create friction"],
    nextExperiment: "Turn the power off, disconnect the linkage, and move only the servo once to compare the sound.",
    confidence: "medium", conceptTags: ["power", "torque"],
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

function escalationInstruction(level: 0 | 1 | 2, locale: Locale) {
  if (level === 1) {
    return locale === "en" ? "Begin the experiment with a directional hint, but do not give the answer or a complete fix." : "방향 힌트를 실험 문장 앞부분에 넣되 정답이나 완성된 고치는 법은 말하지 마세요.";
  }
  if (level === 2) {
    return locale === "en" ? "Briefly explain the actual principle in the observation, then give one experiment that verifies it." : "관찰에서 실제 원리를 짧고 구체적으로 설명하고, 그 원리를 확인할 한 가지 실험을 제시하세요.";
  }
  return locale === "en" ? "Do not give the answer or fix. Let the student choose a cause and run the experiment." : "직접 답이나 고치는 법을 주지 말고, 아이가 원인을 고르고 실험하게 하세요.";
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

export function diagnosisPromptContext({
  blueprint,
  designSpec,
  checklist,
  locale,
}: {
  blueprint: string;
  designSpec?: DesignSpec;
  checklist?: BuildChecklist;
  locale: Locale;
}) {
  const stage = !checklist?.designConfirmed
    ? (locale === "en" ? "still confirming the design" : "아직 설계를 확정하는 중")
    : !checklist.wiringConnected
      ? (locale === "en" ? "still working on wiring" : "아직 배선을 연결하는 중")
      : !checklist.structureBuilt
        ? (locale === "en" ? "still building the structure" : "아직 구조를 만드는 중")
        : (locale === "en" ? "design, wiring, and structure are all checked" : "설계·배선·구조를 모두 확인함");
  const checklistText = locale === "en"
    ? `Student self-check: design ${checklist?.designConfirmed ? "checked" : "not checked"}; wiring ${checklist?.wiringConnected ? "checked" : "not checked"}; structure ${checklist?.structureBuilt ? "checked" : "not checked"}. The group says it is ${stage}.`
    : `학생 자기 점검: 설계 ${checklist?.designConfirmed ? "확인" : "미확인"}; 배선 ${checklist?.wiringConnected ? "확인" : "미확인"}; 구조 ${checklist?.structureBuilt ? "확인" : "미확인"}. 이 모둠은 ${stage}이라고 표시했습니다.`;
  if (!designSpec) return `${locale === "en" ? "Build" : "작품"}: ${blueprint}\n${checklistText}`;
  const predictions = designSpec.answers.map((answer) => `${answer.question}: ${answer.answer}`).join(" | ");
  return locale === "en"
    ? `Planned build: ${designSpec.skin} using ${designSpec.mechanism}. Prediction record: ${predictions}.\n${checklistText}`
    : `계획한 작품: ${designSpec.skin}에 ${designSpec.mechanism}을 사용. 설계 예측 기록: ${predictions}.\n${checklistText}`;
}

export async function diagnose({
  symptom,
  studentText,
  photoDataUrl,
  blueprint,
  designSpec,
  checklist,
  activeConcept,
  escalationLevel,
  locale,
}: {
  symptom: Symptom;
  studentText?: string;
  photoDataUrl?: string;
  blueprint: string;
  designSpec?: DesignSpec;
  checklist?: BuildChecklist;
  activeConcept?: ConceptTag;
  escalationLevel: 0 | 1 | 2;
  locale: Locale;
}): Promise<{ diagnosis: Diagnosis; usedFallback: boolean; promptContext: string }> {
  const promptContext = diagnosisPromptContext({ blueprint, designSpec, checklist, locale });
  const fallback = structuredClone((locale === "en" ? symptomFallbacksEn : symptomFallbacks)[symptom]);
  if (photoDataUrl && !process.env.OPENAI_API_KEY) {
    fallback.observation = locale === "en" ? "I received the photo, but the connection points and weight distribution are not clear enough to diagnose confidently on screen." : "사진은 받았지만 연결 위치와 무게가 몰린 곳을 화면만으로 확실히 구분하기 어려워요.";
    fallback.confidence = "low";
  }
  if (escalationLevel === 1) {
    fallback.nextExperiment = locale === "en" ? `Hint: let’s change only one thing at a time. ${fallback.nextExperiment}` : `힌트: 한 번에 한 가지만 바꿔 볼까요? ${fallback.nextExperiment}`;
  }
  if (escalationLevel === 2) {
    fallback.observation = locale === "en" ? `${fallback.observation} The farther a load is from the pivot, the harder it is for the same motor to hold; power and signal also travel along different paths.` : `${fallback.observation} 힘은 축에서 멀어질수록 같은 모터가 버티기 더 어려워지고, 전기와 신호는 서로 다른 길로 움직여요.`;
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return { diagnosis: fallback, usedFallback: true, promptContext };

  const symptomLabel = locale === "en" ? SYMPTOM_LABELS_I18N.en[symptom] : SYMPTOMS.find((item) => item.id === symptom)?.label ?? symptom;
  const userContent: Array<Record<string, string>> = [
    {
      type: "input_text",
      text: locale === "en"
        ? `Build: ${blueprintLabel(blueprint, "en")}\n${promptContext}\nChosen symptom: ${symptomLabel}\nStudent note: ${studentText || "None"}\nCurrent help level: ${escalationLevel}${activeConcept ? `\nThis group is continuing experiments on a ${activeConcept} problem.` : ""}`
        : `작품: ${blueprint}\n${promptContext}\n고른 증상: ${symptomLabel}\n학생 메모: ${studentText || "없음"}\n현재 도움 단계: ${escalationLevel}${activeConcept ? `\n이 모둠은 현재 ${activeConcept} 문제를 이어서 실험 중입니다.` : ""}`,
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
                text: locale === "en"
                  ? `You are a Socratic TA for grades 3–6 building cardboard robots. Respond in short, warm, natural English without sounding childish. Use the group’s prediction record and self-check to narrow the diagnosis and look for visible differences between the plan and reality. Never criticize, repair, or improve the design in advance; discovery through building is the lesson. If there is a photo, first describe visible wiring, structure, and weight distribution; honestly use low confidence when needed. Give exactly three distinct causes in student-friendly language, with one as your best guess. Choose exactly 1–2 concept tags. When an ongoing concept is provided, keep the concept tagging consistent with that problem unless the new photo or symptom clearly shows a different issue. ${escalationInstruction(escalationLevel, locale)}`
                  : `당신은 초등 3–6학년이 판지 로봇을 만드는 수업의 소크라테스식 TA입니다. 한국어로 짧고 따뜻하게 쓰되 유아적으로 말하지 마세요. 모둠의 설계 예측 기록과 자기 점검을 사용해 진단 범위를 좁히고, 계획과 실제 모습이 달라진 곳을 살펴보세요. 설계를 미리 비판하거나 고쳐 주거나 개선하지 마세요. 만들어 보며 발견하는 것이 수업입니다. 사진이 있으면 실제로 보이는 배선, 구조, 무게 분포를 먼저 말하고 확신이 낮으면 솔직히 low로 표시하세요. 가설은 아이 말투의 서로 다른 원인 3개이며 하나는 가장 좋은 추측이어야 합니다. 개념 태그는 반드시 1–2개만 고르세요. 진행 중인 개념이 주어지면 새 사진이나 증상이 명확히 다른 문제를 보여주는 경우가 아니라면 그 문제와 태그를 일관되게 유지하세요. ${escalationInstruction(escalationLevel, locale)}`,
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
    return { diagnosis: JSON.parse(outputText) as Diagnosis, usedFallback: false, promptContext };
  } catch (error) {
    console.error("Maker TA OpenAI fallback:", error);
    return { diagnosis: fallback, usedFallback: true, promptContext };
  }
}
