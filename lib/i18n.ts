import type { ConceptTag, Stage, Symptom } from "@/lib/types";

export type Locale = "ko" | "en";

export function localeFrom(value?: string | string[]): Locale {
  return value === "en" ? "en" : "ko";
}

export function withLocale(path: string, locale: Locale) {
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}lang=${locale}`;
}

export function withClassLocale(path: string, locale: Locale, classId?: string) {
  return withLocale(classId && classId !== "sample" ? `${path}?classId=${encodeURIComponent(classId)}` : path, locale);
}

export const CONCEPT_LABELS_I18N: Record<Locale, Record<ConceptTag, string>> = {
  ko: {
    power: "전원",
    circuit: "회로",
    chip: "칩",
    center_of_mass: "무게중심",
    torque: "토크",
    pivot_support_return: "축·지지대·원복력",
  },
  en: {
    power: "Power",
    circuit: "Circuit",
    chip: "Chip",
    center_of_mass: "Center of mass",
    torque: "Torque",
    pivot_support_return: "Pivot · support · return",
  },
};

export const STAGE_LABELS_I18N: Record<Locale, Record<Stage, string>> = {
  ko: {
    assemble_kit: "응원봇 탐구",
    design: "아이디어 설계",
    build: "만들기",
    iterate: "고쳐 만들기",
    present: "발표 준비",
  },
  en: {
    assemble_kit: "Cheer-bot lab",
    design: "Idea design",
    build: "Build",
    iterate: "Test & improve",
    present: "Presentation",
  },
};

export const SYMPTOM_LABELS_I18N: Record<Locale, Record<Symptom, string>> = {
  ko: {
    not_moving: "아예 안 움직여요",
    twitch_only: "움찔만 해요",
    wrong_direction: "반대로 움직여요",
    too_small: "조금만 움직여요",
    no_return: "움직인 뒤 안 돌아와요",
    sagging: "부품이 쳐져요",
    weird_noise: "이상한 소리가 나요",
  },
  en: {
    not_moving: "It does not move",
    twitch_only: "It only twitches",
    wrong_direction: "It moves the wrong way",
    too_small: "It barely moves",
    no_return: "It does not return",
    sagging: "A part is sagging",
    weird_noise: "It makes a strange noise",
  },
};

const blueprintEnglish: Record<string, string> = {
  "끄덕이는 머리 — 선생님 시연 로봇": "Nodding head — teacher demo robot",
  "딱딱거리는 턱 — 악어": "Snapping jaw — crocodile",
  "날개 퍼덕이기 — 드래곤": "Flapping wings — dragon",
  "꼬리 흔들기 — 고양이": "Wagging tail — cat",
  "열리는 뚜껑 — 보물상자": "Opening lid — treasure chest",
  "쪼아대는 부리 — 딱따구리": "Pecking beak — woodpecker",
  "딱딱거리는 턱 — 상어": "Snapping jaw — shark",
  "손 흔들며 인사 — 우주 로봇": "Waving hello — space robot",
  "두더지 팝업 — 로켓": "Pop-up mechanism — rocket",
  "끄덕이는 머리 — 토끼": "Nodding head — rabbit",
  "날개 퍼덕이기 — 나비": "Flapping wings — butterfly",
  "열리는 뚜껑 — 쓰레기통 괴물": "Opening lid — trash-can monster",
};

const observationEnglish: Record<string, string> = {
  "빨간 전원선을 뽑으니 서보와 칩의 움직임이 함께 멈췄어요.": "When the red power wire was unplugged, both the servo and the chip stopped.",
  "주황 신호선만 빠져 있고 칩의 불은 켜져 있어요.": "Only the orange signal wire is unplugged, while the chip light is still on.",
  "팔 끝에 종이클립을 달자 팔이 아래로 처지고 서보가 떨려요.": "With paper clips on the end, the arm sags and the servo shakes.",
  "긴 악어 턱이 떨리지만 끝까지 올라가지 않아요.": "The long crocodile jaw shakes but cannot lift all the way.",
  "드래곤 날개 끝의 장식과 스테이플러 심 쪽으로 무게가 몰려 있어요.": "The dragon wing’s weight is concentrated near the tip decorations and hidden staples.",
  "전원 불은 켜졌지만 배럴잭의 +와 -가 브레드보드 길로 이어지지 않았어요.": "The power light is on, but the barrel jack’s + and − are not connected to the breadboard rails.",
  "상어 턱의 축은 돌지만 턱을 다시 닫아 주는 연결은 보이지 않아요.": "The shark jaw pivots, but there is no visible connection pulling it closed again.",
  "고양이 꼬리는 움직이지만 기대한 방향과 반대로 돌아가요.": "The cat’s tail moves, but it turns in the opposite direction from what the group expected.",
  "같은 케이블과 코드로 정상 칩은 연결되지만 이 칩만 업로드가 시작되지 않아요.": "The same cable and code work with another chip, but uploading never starts on this one.",
  "세 서보가 동시에 시작할 때 칩 불이 잠깐 어두워지고 소리가 나요.": "When three servos start together, the chip light briefly dims and the motors make noise.",
  "브레드보드의 한쪽 전원 레일에서만 전기가 이어지지 않아요.": "Power fails to continue through just one rail of the breadboard.",
  "서보를 머리 안에 붙이자 머리 전체가 앞으로 기울어요.": "After mounting the servo inside the head, the whole head tips forward.",
  "나비 날개 끝 장식 때문에 몸통의 균형점이 한쪽으로 움직였어요.": "The butterfly’s wing-tip decorations shift the body’s balance point to one side.",
  "뚜껑은 열리지만 두꺼운 겉장식을 붙인 뒤 움직이는 범위가 작아졌어요.": "The lid opens, but its range became smaller after thick decorations were added.",
};

export const INTERVENTIONS_EN: Record<ConceptTag, string> = {
  power: "Have students trace the power path with a finger: where electricity starts, travels, and arrives. Then compare the chip power and motor power separately.",
  circuit: "Place an LED’s legs in two holes on the same breadboard row to reveal the invisible internal path. Then move only one connection at a time.",
  chip: "Use the same cable and code with a known-good chip and the suspected chip. Keep everything else unchanged so the comparison is fair.",
  center_of_mass: "Balance the build on one finger to find its center of mass. Let students feel the difference before and after moving heavy parts closer to the pivot.",
  torque: "Put a short stick and then a long stick on the servo horn. Let students gently press the end and feel how arm length changes the force.",
  pivot_support_return: "Mark the pivot, support, and return rubber band with three colors. Remove one at a time and compare what changes in the motion.",
};

export function blueprintLabel(value: string, locale: Locale) {
  return locale === "en" ? blueprintEnglish[value] ?? value : value;
}

export function observationLabel(value: string, locale: Locale) {
  return locale === "en" ? observationEnglish[value] ?? value : value;
}

export const ARCHETYPE_EN: Record<string, string> = {
  "첫 질문 설계자": "First-question designer",
  "뜻밖의 발견자": "Unexpected discoverer",
  "대담한 재설계자": "Bold redesigner",
  "끈질긴 검증가": "Persistent tester",
  "연결의 탐험가": "Connection explorer",
  "관찰의 달인": "Master observer",
};

export const NEXT_CHALLENGE_EN: Record<string, string> = {
  "첫 질문 설계자": "Turn the first thing you want to check into a clear experiment question.",
  "뜻밖의 발견자": "Explain how an unexpected motion became part of your robot’s story.",
  "대담한 재설계자": "Draw the first design and the new design side by side, then compare them.",
  "끈질긴 검증가": "Tell the class what you changed and what you deliberately kept the same.",
  "연결의 탐험가": "Draw arrows to show how the three ideas connect inside your robot.",
  "관찰의 달인": "Show the before and after so a classmate can spot the difference.",
};
