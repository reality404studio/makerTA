import seedData from "@/data/seed.json";
import {
  BUILD_FORMATS,
  CONCEPT_LABELS,
  DEFAULT_TEACHER_CALL_MINUTES,
  INTERVENTIONS,
  SAMPLE_CLASS_ID,
  SAMPLE_TEACHER_CALL_MINUTES,
} from "@/lib/constants";
import type {
  AppState,
  Badge,
  BuildChecklist,
  ConceptTag,
  DesignAnswer,
  GroupState,
  Interaction,
  TeacherAlert,
} from "@/lib/types";

declare global {
  var makerTaClasses: Record<string, AppState> | undefined;
}

function shiftTimestamp(value: string, delta: number) {
  return new Date(new Date(value).getTime() + delta).toISOString();
}

function createFreshState(): AppState {
  const raw = structuredClone(seedData) as unknown as AppState;
  const delta = Date.now() - new Date(raw.generatedAt).getTime();
  raw.generatedAt = new Date().toISOString();
  raw.groups = raw.groups.map((group) => ({
    ...group,
    ...(group.stuckSince
      ? { stuckSince: shiftTimestamp(group.stuckSince, delta) }
      : {}),
  }));
  raw.interactions = raw.interactions.map((interaction) => ({
    ...interaction,
    timestamp: shiftTimestamp(interaction.timestamp, delta),
  }));
  return {
    ...raw,
    classId: SAMPLE_CLASS_ID,
    settings: {
      groupCount: raw.groups.length,
      includeLesson1: true,
      teacherCallMinutes: SAMPLE_TEACHER_CALL_MINUTES,
      ...raw.settings,
    },
  } as AppState;
}

function classes() {
  globalThis.makerTaClasses ??= { [SAMPLE_CLASS_ID]: createFreshState() };
  return globalThis.makerTaClasses;
}

function state(classId = SAMPLE_CLASS_ID) {
  return classes()[classId];
}

export function getGroup(groupId: string, classId = SAMPLE_CLASS_ID) {
  return state(classId)?.groups.find((group) => group.groupId === groupId);
}

export function getGroupInteractions(groupId: string, classId = SAMPLE_CLASS_ID) {
  return (state(classId)?.interactions ?? [])
    .filter((interaction) => interaction.groupId === groupId)
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

function minutesSince(timestamp?: string) {
  if (!timestamp) return 0;
  return Math.max(0, Math.floor((Date.now() - new Date(timestamp).getTime()) / 60_000));
}

function unresolvedForConcept(groupId: string, concept: ConceptTag, classId: string) {
  return getGroupInteractions(groupId, classId)
    .filter(
      (interaction) =>
        interaction.conceptTags.includes(concept) &&
        interaction.experimentResult === "failed",
    )
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

function makeAlert(group: GroupState, classId: string): TeacherAlert | null {
  if (!group.activeConcept || !group.stuckSince) return null;

  const current = state(classId);
  if (!current) return null;
  const teacherCallMinutes = current.settings.teacherCallMinutes;
  const watchMinutes = Math.ceil(teacherCallMinutes * 0.4);
  const minutes = minutesSince(group.stuckSince);
  const unresolved = unresolvedForConcept(group.groupId, group.activeConcept, classId);
  const latest = getGroupInteractions(group.groupId, classId).slice(0, 2);
  const lowConfidence =
    latest.length === 2 &&
    latest.every((interaction) => interaction.aiResponse.confidence === "low");
  const reachedLevelTwo = unresolved.some(
    (interaction) => interaction.escalationLevel === 2,
  );
  const severity =
    minutes >= teacherCallMinutes || lowConfidence || reachedLevelTwo ? "intervene" : "watch";

  if (severity === "watch" && minutes < watchMinutes && unresolved.length < 2) return null;

  const label = CONCEPT_LABELS[group.activeConcept];
  const reason = lowConfidence
    ? "사진 진단의 확신이 두 번 연속 낮음"
    : reachedLevelTwo && minutes < teacherCallMinutes
      ? "설명 단계까지 갔지만 해결되지 않음"
      : `${label} 개념에서 ${minutes}분째 고착`;

  return {
    id: `alert-${group.groupId}`,
    groupId: group.groupId,
    severity,
    summary: `${Number(group.groupId.split("-")[1])}모둠이 ${reason}`,
    suggestedIntervention: INTERVENTIONS[group.activeConcept],
    timestamp: unresolved[0]?.timestamp ?? group.stuckSince,
  };
}

export function getState(classId = SAMPLE_CLASS_ID): AppState | null {
  const current = state(classId);
  if (!current) return null;
  current.alerts = current.groups
    .map((group) => makeAlert(group, classId))
    .filter((alert): alert is TeacherAlert => Boolean(alert))
    .sort((a, b) => {
      if (a.severity !== b.severity) return a.severity === "intervene" ? -1 : 1;
      return b.timestamp.localeCompare(a.timestamp);
    });
  return structuredClone(current);
}

export function escalationFor(groupId: string, concept: ConceptTag, classId = SAMPLE_CLASS_ID) {
  const current = state(classId);
  const group = getGroup(groupId, classId);
  const relevant = getGroupInteractions(groupId, classId).filter((interaction) =>
    interaction.conceptTags.includes(concept),
  );
  const failed = relevant.filter(
    (interaction) => interaction.experimentResult === "failed",
  ).length;
  const dontKnow = relevant.filter(
    (interaction) => interaction.selectedHypothesis === "dont_know",
  ).length;
  const stuckMinutes =
    group?.activeConcept === concept ? minutesSince(group.stuckSince) : 0;

  const principleMinutes = Math.ceil((current?.settings.teacherCallMinutes ?? SAMPLE_TEACHER_CALL_MINUTES) * 0.8);
  if (failed >= 4 || stuckMinutes >= principleMinutes) return 2 as const;
  if (failed >= 2 || dontKnow >= 2) return 1 as const;
  return 0 as const;
}

export function addInteraction(interaction: Interaction, classId = SAMPLE_CLASS_ID) {
  const current = state(classId);
  if (!current) return null;
  current.interactions.push(interaction);
  const group = current.groups.find((item) => item.groupId === interaction.groupId);
  if (group && !group.activeConcept && !group.stuckSince) {
    const primary = interaction.conceptTags[0];
    group.activeConcept = primary;
    group.stuckSince = interaction.timestamp;
  }
  return interaction;
}

export function updateInteraction(
  interactionId: string,
  update: Pick<Interaction, "selectedHypothesis"> | Pick<Interaction, "experimentResult">,
  classId = SAMPLE_CLASS_ID,
) {
  const current = state(classId);
  if (!current) return null;
  const interaction = current.interactions.find((item) => item.id === interactionId);
  if (!interaction) return null;

  if ("selectedHypothesis" in update) {
    interaction.selectedHypothesis = update.selectedHypothesis;
  }
  if ("experimentResult" in update && update.experimentResult) {
    interaction.experimentResult = update.experimentResult;
    interaction.resolved = update.experimentResult === "worked";
    const group = current.groups.find((item) => item.groupId === interaction.groupId);
    if (group && interaction.resolved) {
      group.activeConcept = undefined;
      group.stuckSince = undefined;
    }
  }
  return interaction;
}

function badgeFromLog(group: GroupState, logs: Interaction[]): Badge {
  const evidenceText = logs.find((log) => log.studentText)?.studentText;
  const failed = logs.filter((log) => log.experimentResult === "failed").length;
  const concepts = new Set(logs.flatMap((log) => log.conceptTags));
  const lastObservation = logs[0]?.aiResponse.observation;

  if (!logs.length) {
    return {
      archetype: "첫 질문 설계자",
      evidence: "아직 도움 기록이 없어, 발표에서 첫 실험 질문을 직접 정할 준비를 하고 있어요.",
      nextChallenge: "친구들에게 가장 먼저 확인하고 싶은 한 가지를 질문으로 만들어 보세요.",
    };
  }
  if (evidenceText?.includes("반대")) {
    return {
      archetype: "뜻밖의 발견자",
      evidence: `“${evidenceText}” — 예상과 다른 움직임을 새 동작으로 바꾸어 시험했어요.`,
      nextChallenge: "우연히 나온 움직임을 작품의 이야기와 연결해 설명해 보세요.",
    };
  }
  if (evidenceText?.includes("뼈대")) {
    return {
      archetype: "대담한 재설계자",
      evidence: `“${evidenceText}” — 만들기 순서 자체를 바꾸어 문제를 풀었어요.`,
      nextChallenge: "처음 설계와 바꾼 설계를 나란히 그려 장점을 비교해 보세요.",
    };
  }
  if (failed >= 3) {
    return {
      archetype: "끈질긴 검증가",
      evidence: `${CONCEPT_LABELS[logs[0].conceptTags[0]]} 문제에서 ${failed}번의 실패 결과를 남기고도 다음 실험을 이어 갔어요.`,
      nextChallenge: "실험할 때 바꾼 것과 그대로 둔 것을 한 문장으로 발표해 보세요.",
    };
  }
  if (concepts.size >= 3) {
    return {
      archetype: "연결의 탐험가",
      evidence: `${[...concepts].map((tag) => CONCEPT_LABELS[tag]).join("·")}를 오가며 움직임의 원인을 연결했어요.`,
      nextChallenge: "세 개념이 작품 안에서 어떤 순서로 이어지는지 화살표로 그려 보세요.",
    };
  }
  return {
    archetype: "관찰의 달인",
    evidence: lastObservation ?? `${group.blueprint}의 변화를 자세히 기록했어요.`,
    nextChallenge: "고치기 전과 후의 차이를 친구가 알아볼 수 있게 두 장면으로 보여 주세요.",
  };
}

export function generateBadges(classId = SAMPLE_CLASS_ID) {
  const current = state(classId);
  if (!current) return [];
  for (const group of current.groups) {
    group.currentStage = "present";
    group.badge = badgeFromLog(group, getGroupInteractions(group.groupId, classId));
  }
  return current.groups.map((group) => ({ groupId: group.groupId, badge: group.badge }));
}

export function applyGeneratedBadges(
  generated: Array<{ groupId: string; archetype: string; evidence: string; nextChallenge: string }>,
  classId = SAMPLE_CLASS_ID,
) {
  const current = state(classId);
  if (!current) return [];
  for (const item of generated) {
    const group = current.groups.find((candidate) => candidate.groupId === item.groupId);
    if (!group) continue;
    group.currentStage = "present";
    group.badge = {
      archetype: item.archetype,
      evidence: item.evidence,
      nextChallenge: item.nextChallenge,
    };
  }
  return current.groups.map((group) => ({ groupId: group.groupId, badge: group.badge }));
}

export function createClass({
  groupCount,
  includeLesson1,
  teacherCallMinutes = DEFAULT_TEACHER_CALL_MINUTES,
}: {
  groupCount: number;
  includeLesson1: boolean;
  teacherCallMinutes?: number;
}) {
  const classId = `class-${crypto.randomUUID().slice(0, 8)}`;
  const checklist: BuildChecklist = {
    designConfirmed: false,
    wiringConnected: false,
    structureBuilt: false,
  };
  const next: AppState = {
    classId,
    generatedAt: new Date().toISOString(),
    settings: { groupCount, includeLesson1, teacherCallMinutes },
    groups: Array.from({ length: groupCount }, (_, index) => ({
      groupId: `group-${index + 1}`,
      groupName: `${index + 1}모둠`,
      blueprint: "",
      currentStage: includeLesson1 ? "assemble_kit" : "design",
      checklist: structuredClone(checklist),
    })),
    interactions: [],
    alerts: [],
    buildFormats: structuredClone(BUILD_FORMATS),
  };
  classes()[classId] = next;
  return structuredClone(next);
}

function cleanSkin(idea: string) {
  const clean = idea.trim().replace(/[!！?.。]+$/g, "").replace(/(이요|요)$/u, "").trim();
  return clean || idea.trim();
}

export function completeGroupOnboarding({
  classId,
  groupId,
  groupName,
  idea,
  formatId,
  answers,
  designRisk,
}: {
  classId: string;
  groupId: string;
  groupName: string;
  idea: string;
  formatId: string;
  answers: DesignAnswer[];
  designRisk: boolean;
}) {
  const current = state(classId);
  const group = getGroup(groupId, classId);
  const format = current?.buildFormats.find((candidate) => candidate.id === formatId);
  if (!current || !group || !format) return null;
  const skin = cleanSkin(idea);
  group.groupName = groupName.trim();
  group.blueprint = `${format.mechanism} — ${skin}`;
  group.currentStage = current.settings.includeLesson1 ? "assemble_kit" : "build";
  group.designSpec = {
    idea: idea.trim(),
    formatId,
    mechanism: format.mechanism,
    skin,
    answers: structuredClone(answers),
  };
  group.designRisk = designRisk;
  group.checklist ??= { designConfirmed: false, wiringConnected: false, structureBuilt: false };
  return structuredClone(group);
}

export function updateGroupChecklist(
  classId: string,
  groupId: string,
  checklist: BuildChecklist,
) {
  const group = getGroup(groupId, classId);
  if (!group) return null;
  group.checklist = structuredClone(checklist);
  return structuredClone(group);
}
