import type { BuildFormat, ConceptTag, Stage, Symptom } from "./types";

export const CONCEPT_LABELS: Record<ConceptTag, string> = {
  power: "전원",
  circuit: "회로",
  chip: "칩",
  center_of_mass: "무게중심",
  torque: "토크",
  pivot_support_return: "축·지지대·원복력",
};

export const STAGE_LABELS: Record<Stage, string> = {
  assemble_kit: "응원봇 탐구",
  design: "아이디어 설계",
  build: "만들기",
  iterate: "고쳐 만들기",
  present: "발표 준비",
};

export const SYMPTOMS: Array<{
  id: Symptom;
  icon: string;
  label: string;
}> = [
  { id: "not_moving", icon: "⏸", label: "아예 안 움직여요" },
  { id: "twitch_only", icon: "〰", label: "움찔만 해요" },
  { id: "wrong_direction", icon: "↩", label: "반대로 움직여요" },
  { id: "too_small", icon: "↔", label: "조금만 움직여요" },
  { id: "no_return", icon: "↪", label: "움직인 뒤 안 돌아와요" },
  { id: "sagging", icon: "⌄", label: "부품이 쳐져요" },
  { id: "weird_noise", icon: "♪", label: "이상한 소리가 나요" },
];

export const BUILD_FORMATS: BuildFormat[] = [
  { id: "nod", mechanism: "끄덕이는 머리", principle: "목의 시소 축", skins: ["로봇", "토끼", "고양이"], difficulty: "easy" },
  { id: "jaw", mechanism: "딱딱거리는 턱", principle: "지렛대 턱 + 고무줄 원복", skins: ["악어", "공룡", "상어"], difficulty: "easy" },
  { id: "tail", mechanism: "꼬리 흔들기", principle: "서보혼 직접 연결", skins: ["강아지", "고양이"], difficulty: "easy" },
  { id: "wave", mechanism: "손 흔들며 인사", principle: "직접 회전", skins: ["로봇", "곰"], difficulty: "easy" },
  { id: "beak", mechanism: "쪼아대는 부리", principle: "빠른 왕복 지렛대", skins: ["딱따구리", "닭"], difficulty: "medium" },
  { id: "popup", mechanism: "두더지 팝업", principle: "회전을 상하운동으로 바꾸는 크랭크", skins: ["두더지", "토스트", "로켓"], difficulty: "medium" },
  { id: "lid", mechanism: "열리는 뚜껑", principle: "경첩 축", skins: ["보물상자", "우체통", "쓰레기통 괴물"], difficulty: "medium" },
  { id: "wings", mechanism: "날개 퍼덕이기", principle: "하나의 서보와 두 링크", skins: ["새", "나비", "드래곤"], difficulty: "challenge" },
];

export const INTERVENTIONS: Record<ConceptTag, string> = {
  power: "전원선을 하나씩 따라가며 손가락으로 ‘전기가 출발하는 곳–지나는 곳–도착하는 곳’을 짚게 하세요. 모터 전원과 칩 전원을 분리해 비교해 주세요.",
  circuit: "브레드보드의 같은 줄 두 구멍에 LED 다리를 꽂아 보며 보이지 않는 내부 길을 직접 확인하게 하세요. 이후 연결을 한 칸씩만 옮겨 비교합니다.",
  chip: "정상 칩과 의심 칩에 같은 케이블·같은 코드를 번갈아 연결하세요. 한 번에 하나만 바꾸는 비교 실험을 진행해 주세요.",
  center_of_mass: "작품을 손가락 하나 위에 올려 균형점을 찾게 하세요. 무거운 부품을 축 가까이 옮기기 전과 후를 직접 들어 비교해 주세요.",
  torque: "서보혼에 짧은 막대와 긴 막대를 번갈아 끼우고 끝을 손가락으로 가볍게 눌러 보게 하세요. 팔 길이에 따라 버티는 힘이 어떻게 달라지는지 몸으로 느끼게 해 주세요.",
  pivot_support_return: "축, 축을 잡는 지지대, 다시 돌아오게 하는 고무줄을 서로 다른 색 스티커로 표시하세요. 세 요소를 하나씩 빼고 움직임이 어떻게 달라지는지 비교하게 해 주세요.",
};

export const BADGE_ARCHETYPES = [
  "첫 질문 설계자",
  "뜻밖의 발견자",
  "대담한 재설계자",
  "끈질긴 검증가",
  "연결의 탐험가",
  "관찰의 달인",
] as const;

export const BADGE_ARCHETYPES_EN = [
  "First-question designer",
  "Unexpected discoverer",
  "Bold redesigner",
  "Persistent tester",
  "Connection explorer",
  "Master observer",
] as const;

export const LESSON_NUMBER = 3;
export const SESSION_DURATION_MINUTES = 90;
export const SAMPLE_CLASS_ID = "sample";
export const SAMPLE_TEACHER_CALL_MINUTES = 25;
export const DEFAULT_TEACHER_CALL_MINUTES = 10;
export const TEACHER_CALL_OPTIONS = [5, 10, 15, 20] as const;

export const DESIGN_QUESTION_LABELS = {
  moving_part: "어느 부분이 움직이나요?",
  servo_position: "서보는 어디에 놓이나요?",
  support: "움직이는 부분을 무엇이 받쳐 주나요?",
  return: "무엇이 처음 자리로 돌아오게 하나요?",
} as const;

export const DESIGN_QUESTION_LABELS_EN = {
  moving_part: "Which part moves?",
  servo_position: "Where does the servo sit?",
  support: "What holds the moving part up?",
  return: "What brings it back to its starting place?",
} as const;
