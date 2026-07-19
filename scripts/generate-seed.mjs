import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const now = new Date();
const ago = (minutes) => new Date(now.getTime() - minutes * 60_000).toISOString();

const formats = [
  ["nod", "끄덕이는 머리", "목의 시소 축", ["로봇", "토끼", "고양이"], "easy"],
  ["jaw", "딱딱거리는 턱", "지렛대 턱 + 고무줄 원복", ["악어", "공룡", "상어"], "easy"],
  ["tail", "꼬리 흔들기", "서보혼 직접 연결", ["강아지", "고양이"], "easy"],
  ["wave", "손 흔들며 인사", "직접 회전", ["로봇", "곰"], "easy"],
  ["beak", "쪼아대는 부리", "빠른 왕복 지렛대", ["딱따구리", "닭"], "medium"],
  ["popup", "두더지 팝업", "회전을 상하운동으로 바꾸는 크랭크", ["두더지", "토스트", "로켓"], "medium"],
  ["lid", "열리는 뚜껑", "경첩 축", ["보물상자", "우체통", "쓰레기통 괴물"], "medium"],
  ["wings", "날개 퍼덕이기", "하나의 서보와 두 링크", ["새", "나비", "드래곤"], "challenge"],
].map(([id, mechanism, principle, skins, difficulty]) => ({ id, mechanism, principle, skins, difficulty }));

const blueprints = [
  "끄덕이는 머리 — 선생님 시연 로봇",
  "딱딱거리는 턱 — 악어",
  "날개 퍼덕이기 — 드래곤",
  "꼬리 흔들기 — 고양이",
  "열리는 뚜껑 — 보물상자",
  "쪼아대는 부리 — 딱따구리",
  "딱딱거리는 턱 — 상어",
  "손 흔들며 인사 — 우주 로봇",
  "두더지 팝업 — 로켓",
  "끄덕이는 머리 — 토끼",
  "날개 퍼덕이기 — 나비",
  "열리는 뚜껑 — 쓰레기통 괴물",
];

const active = {
  2: ["torque", 31],
  3: ["center_of_mass", 13],
  5: ["circuit", 28],
  7: ["pivot_support_return", 10],
};

const groups = blueprints.map((blueprint, index) => {
  const number = index + 1;
  const current = active[number];
  return {
    groupId: `group-${number}`,
    blueprint,
    currentStage: number === 1 ? "build" : number >= 10 ? "iterate" : number <= 4 ? "build" : "iterate",
    ...(current ? { stuckSince: ago(current[1]), activeConcept: current[0] } : {}),
  };
});

const response = (observation, hypotheses, experiment, confidence = "high") => ({
  observation,
  hypothesisChoices: hypotheses,
  nextExperiment: experiment,
  confidence,
});

let serial = 0;
const interactions = [];
const add = (group, minutes, symptom, concepts, aiResponse, result = "worked", level = 0, selected = 0, studentText, studentTextEn) => {
  interactions.push({
    id: `seed-${String(++serial).padStart(3, "0")}`,
    groupId: `group-${group}`,
    timestamp: ago(minutes),
    symptom,
    ...(studentText ? { studentText } : {}),
    ...(studentTextEn ? { studentTextEn } : {}),
    aiResponse,
    selectedHypothesis: selected,
    experimentResult: result,
    conceptTags: concepts,
    resolved: result === "worked",
    escalationLevel: level,
  });
};

for (let group = 2; group <= 12; group += 1) {
  add(group, 82 - group, "not_moving", ["power"], response(
    "빨간 전원선을 뽑으니 서보와 칩의 움직임이 함께 멈췄어요.",
    ["전기가 들어오는 길이 끊긴 것 같아요", "숫자가 너무 작은 것 같아요", "팔이 너무 가벼운 것 같아요"],
    "빨간 선을 원래 자리에 다시 꽂고 같은 숫자 90을 보내 보세요."
  ));
  add(group, 68 - group, "not_moving", ["circuit", "chip"], response(
    "주황 신호선만 빠져 있고 칩의 불은 켜져 있어요.",
    ["명령이 가는 길만 끊긴 것 같아요", "전기가 모두 끊긴 것 같아요", "서보 팔이 너무 긴 것 같아요"],
    "주황 선만 다시 꽂은 뒤 30과 150을 차례로 보내 보세요."
  ), group % 4 === 0 ? "failed" : "worked", 0, group % 4 === 0 ? 1 : 0);
  add(group, 55 - group, "twitch_only", ["torque", "center_of_mass"], response(
    "팔 끝에 종이클립을 달자 팔이 아래로 처지고 서보가 떨려요.",
    ["끝의 무게가 모터 힘을 이기는 것 같아요", "주황 선이 명령을 두 번 보내는 것 같아요", "빨간 선 색이 맞지 않는 것 같아요"],
    "종이클립을 하나씩 빼면서 같은 각도 90을 보내 보세요."
  ));
}

const cases = {
  2: ["twitch_only", ["torque"], "긴 악어 턱이 떨리지만 끝까지 올라가지 않아요.", "턱 길이가 길어 힘이 부족한 것 같아요", "턱을 절반 길이 종이로 바꿔 같은 각도를 보내 보세요."],
  3: ["sagging", ["center_of_mass", "torque"], "드래곤 날개 끝의 장식과 스테이플러 심 쪽으로 무게가 몰려 있어요.", "날개 끝의 숨은 무게가 너무 큰 것 같아요", "장식을 떼고 날개 뿌리 쪽에 테이프로 붙여 다시 움직여 보세요."],
  5: ["not_moving", ["circuit"], "전원 불은 켜졌지만 배럴잭의 +와 -가 브레드보드 길로 이어지지 않았어요.", "배럴잭 전기가 보드까지 오지 않는 것 같아요", "+/- 나사 단자에 선을 연결하고 멀티미터로 먼저 확인해 보세요."],
  7: ["no_return", ["pivot_support_return"], "상어 턱의 축은 돌지만 턱을 다시 닫아 주는 연결은 보이지 않아요.", "돌아오게 당기는 힘이 없는 것 같아요", "고무줄을 느슨하게 하나 걸고 손으로 턱을 열었다 놓아 보세요."],
};

const caseEvidence = {
  2: ["턱 길이를 절반으로 줄였는데도 계속 떨려요", "We shortened the jaw by half, but it still shakes."],
  3: ["날개 끝 장식을 떼었는데도 한쪽으로 처져요", "We removed the wing-tip decoration, but it still sags to one side."],
  5: ["+와 - 단자를 다시 연결했는데도 움직이지 않아요", "We reconnected the + and − terminals, but it still does not move."],
  7: ["고무줄을 걸었는데도 턱이 끝까지 돌아오지 않아요", "We added a rubber band, but the jaw still does not return all the way."],
};

for (const [groupText, data] of Object.entries(cases)) {
  const group = Number(groupText);
  const [symptom, concepts, observation, best, experiment] = data;
  const count = group === 2 || group === 5 ? 4 : 2;
  for (let index = 0; index < count; index += 1) {
    add(group, (active[group][1] - index * 4), symptom, concepts, response(
      observation,
      [best, "코드 숫자가 너무 작은 것 같아요", "테이프 색이 움직임을 막는 것 같아요"],
      experiment,
      group === 5 && index >= 2 ? "low" : "medium"
    ), "failed", index >= 3 ? 2 : index >= 1 ? 1 : 0, index === 1 ? "dont_know" : 0,
    index === 0 ? caseEvidence[group][0] : undefined,
    index === 0 ? caseEvidence[group][1] : undefined);
  }
}

add(4, 18, "wrong_direction", ["chip"], response(
  "고양이 꼬리는 움직이지만 기대한 방향과 반대로 돌아가요.",
  ["시작 각도와 끝 각도가 바뀐 것 같아요", "전원선이 약한 것 같아요", "꼬리가 너무 가벼운 것 같아요"],
  "30과 150을 입력한 뒤 각각 꼬리가 향한 쪽을 종이에 화살표로 그려 보세요."
), "worked", 0, 0, "반대 움직임을 인사 동작으로 써 봤어요", "We used the unexpected reverse motion as a greeting gesture.");

add(6, 15, "not_moving", ["chip"], response(
  "같은 케이블과 코드로 정상 칩은 연결되지만 이 칩만 업로드가 시작되지 않아요.",
  ["칩 자체를 바꿔 비교해야 할 것 같아요", "부리 길이를 줄여야 할 것 같아요", "고무줄을 더 세게 걸어야 할 것 같아요"],
  "케이블과 코드는 그대로 두고 정상 칩만 바꿔 꽂아 업로드해 보세요."
), "worked", 2, 0, "케이블을 한 시간 바꿔 보고 칩을 바꾸니 됐어요", "After an hour of swapping cables, it worked when we changed the chip.");

add(8, 12, "weird_noise", ["power"], response(
  "세 서보가 동시에 시작할 때 칩 불이 잠깐 어두워지고 소리가 나요.",
  ["모터가 한꺼번에 전기를 많이 쓰는 것 같아요", "팔 색이 서로 다른 것 같아요", "각도 숫자가 너무 예쁜 것 같아요"],
  "서보를 하나만 연결했을 때와 세 개 연결했을 때 칩 불을 비교해 보세요."
), "worked", 1, 0, "모터 전원을 따로 연결하니 셋 다 움직여요", "All three motors moved after we powered them separately.");

add(9, 9, "not_moving", ["circuit"], response(
  "브레드보드의 한쪽 전원 레일에서만 전기가 이어지지 않아요.",
  ["보드 안쪽 길이 끊어진 것 같아요", "로켓이 너무 가벼운 것 같아요", "코드 글씨가 작은 것 같아요"],
  "같은 회로를 옆 전원 레일로 통째로 옮겨 다시 켜 보세요."
), "worked", 1, 0, "옆 줄로 옮기니까 바로 됐어요", "It worked right away when we moved the circuit to the next rail.");

add(10, 8, "sagging", ["center_of_mass"], response(
  "서보를 머리 안에 붙이자 머리 전체가 앞으로 기울어요.",
  ["무거운 서보가 축에서 너무 먼 것 같아요", "숫자 90이 무거운 것 같아요", "주황 선이 짧은 것 같아요"],
  "서보를 몸통에 임시로 붙이고 가벼운 막대만 목까지 이어 보세요."
), "worked", 1, 0, "뼈대부터 만들고 겉모습은 나중에 붙였어요", "We built the frame first and added the outer skin later.");

add(11, 6, "sagging", ["center_of_mass"], response(
  "나비 날개 끝 장식 때문에 몸통의 균형점이 한쪽으로 움직였어요.",
  ["장식 무게가 한쪽에 몰린 것 같아요", "칩이 명령을 잊은 것 같아요", "고무줄 색이 다른 것 같아요"],
  "양쪽 날개를 떼어 손가락 위에서 각각 균형을 비교해 보세요."
));

add(12, 4, "too_small", ["torque"], response(
  "뚜껑은 열리지만 두꺼운 겉장식을 붙인 뒤 움직이는 범위가 작아졌어요.",
  ["뚜껑 무게와 마찰이 커진 것 같아요", "칩 불빛이 약한 것 같아요", "숫자가 반대로 가는 것 같아요"],
  "겉장식을 잠깐 떼고 같은 각도를 보내 움직인 거리를 비교해 보세요."
));

const alerts = [];
const output = {
  classId: "sample",
  generatedAt: now.toISOString(),
  settings: { groupCount: 12, includeLesson1: true, teacherCallMinutes: 25 },
  groups,
  interactions,
  alerts,
  buildFormats: formats,
};
await mkdir(join(root, "data"), { recursive: true });
await writeFile(join(root, "data", "seed.json"), `${JSON.stringify(output, null, 2)}\n`, "utf8");
console.log(`Generated ${groups.length} groups and ${interactions.length} interactions.`);
