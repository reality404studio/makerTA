export type StudentArchetypeId =
  | "idea-spark"
  | "build-explorer"
  | "debug-detective"
  | "brave-rebuilder"
  | "team-connector"
  | "detail-guardian"
  | "story-speaker"
  | "imagination-engine";

type LocalizedText = { ko: string; en: string };

export type StudentArchetypeDefinition = {
  id: StudentArchetypeId;
  displayName: LocalizedText;
  shortDescription: LocalizedText;
  strengthMessage: LocalizedText;
  teacherNote: LocalizedText;
  badgeImagePath: string;
  badgeAlt: LocalizedText;
  visualConcept: string;
};

export type PrototypeStudent = {
  id: string;
  groupId: string;
  name: string;
  nameEn: string;
};

export type StudentBadgeAssignment = {
  studentId: string;
  archetypeId: StudentArchetypeId;
  source: "prototype-manual";
};

export const STUDENT_ARCHETYPES: Record<StudentArchetypeId, StudentArchetypeDefinition> = {
  "idea-spark": {
    id: "idea-spark",
    displayName: { ko: "아이디어 불꽃", en: "Idea Spark" },
    shortDescription: { ko: "새로운 가능성을 보여 주는 신선한 아이디어를 꺼내요.", en: "Brings fresh ideas that help the team see new possibilities." },
    strengthMessage: { ko: "오늘 만들기에서 새로운 아이디어를 제안해 팀이 여러 방향을 탐색하도록 도왔어요.", en: "During today’s build, you introduced ideas that gave the team new directions to explore." },
    teacherNote: { ko: "새로운 개념, 변형, 이야기, 재료를 제안한 장면에 어울려요.", en: "Useful when a student proposes concepts, variations, stories, mechanisms, or materials." },
    badgeImagePath: "/badges/badge-idea-spark.svg",
    badgeAlt: { ko: "아이디어 불꽃 뱃지: 별 모양 불꽃을 띄운 작은 전구 캐릭터", en: "Idea Spark badge: a small lightbulb character with a star-shaped spark." },
    visualConcept: "Rounded lightbulb creature with a star spark and orbit marks.",
  },
  "build-explorer": {
    id: "build-explorer",
    displayName: { ko: "만들기 탐험가", en: "Build Explorer" },
    shortDescription: { ko: "손으로 만들고 시험하며 재료의 가능성을 발견해요.", en: "Learns by building, testing, and discovering with their hands." },
    strengthMessage: { ko: "오늘 만들기에서 재료를 직접 탐색하고, 팀의 아이디어를 시험할 수 있는 형태로 바꾸었어요.", en: "During today’s build, you explored materials directly and helped turn ideas into something the team could test." },
    teacherNote: { ko: "조립, 재료 실험, 손으로 하는 반복 제작 장면에 어울려요.", en: "Useful for active prototyping, material experiments, assembly, and hands-on iteration." },
    badgeImagePath: "/badges/badge-build-explorer.svg",
    badgeAlt: { ko: "만들기 탐험가 뱃지: 둥근 보안경을 쓰고 렌치와 골판지를 든 캐릭터", en: "Build Explorer badge: a goggled maker holding a wrench and cardboard tab." },
    visualConcept: "Goggled construction creature holding a wrench and cardboard tab.",
  },
  "debug-detective": {
    id: "debug-detective",
    displayName: { ko: "디버그 탐정", en: "Debug Detective" },
    shortDescription: { ko: "무엇이 작동하지 않는지 단서를 따라 원인을 살펴봐요.", en: "Follows clues to understand what is not working." },
    strengthMessage: { ko: "오늘 만들기에서 문제를 자세히 살펴보고, 팀이 무엇을 바꿔야 하는지 찾도록 도왔어요.", en: "During today’s build, you looked closely at the problem and helped the team find what needed to change." },
    teacherNote: { ko: "배선, 움직임, 코드, 재료 간섭의 원인을 점검한 장면에 어울려요.", en: "Useful for checking wiring, movement, code behavior, interference, or mechanical failure." },
    badgeImagePath: "/badges/badge-debug-detective.svg",
    badgeAlt: { ko: "디버그 탐정 뱃지: 돋보기로 작은 톱니를 살피는 둥근 캐릭터", en: "Debug Detective badge: a round character inspecting a tiny gear with a magnifying glass." },
    visualConcept: "Round investigator inspecting a tiny gear with a magnifying glass.",
  },
  "brave-rebuilder": {
    id: "brave-rebuilder",
    displayName: { ko: "다시 짓는 용기", en: "Brave Rebuilder" },
    shortDescription: { ko: "첫 시도가 잘되지 않아도 다시 만들며 나아가요.", en: "Keeps rebuilding when the first attempt does not work." },
    strengthMessage: { ko: "오늘 만들기에서 첫 실패에 멈추지 않고 다시 시도하며 설계를 더 나아지게 했어요.", en: "During today’s build, you were willing to try again and improve the design instead of stopping at the first failure." },
    teacherNote: { ko: "수리, 반복, 실패한 시제품에서 다시 출발한 장면에 어울려요.", en: "Useful for persistence, repair, iteration, and recovering from a failed prototype." },
    badgeImagePath: "/badges/badge-brave-rebuilder.svg",
    badgeAlt: { ko: "다시 짓는 용기 뱃지: 갈라진 골판지에 밝은 패치를 붙이는 로봇", en: "Brave Rebuilder badge: a patchwork robot repairing cracked cardboard with a bright patch." },
    visualConcept: "Patchwork robot repairing a cracked cardboard shape with a bright patch.",
  },
  "team-connector": {
    id: "team-connector",
    displayName: { ko: "팀 연결고리", en: "Team Connector" },
    shortDescription: { ko: "사람과 아이디어가 함께 움직이도록 이어 줘요.", en: "Helps people and ideas work together." },
    strengthMessage: { ko: "오늘 만들기에서 팀이 서로 듣고 나누며 함께 앞으로 나아가도록 도왔어요.", en: "During today’s build, you helped the team listen, share, and move forward together." },
    teacherNote: { ko: "도구 공유, 차례 지키기, 친구 돕기, 의견 연결 장면에 어울려요.", en: "Useful for collaboration, turn-taking, peer support, and coordination." },
    badgeImagePath: "/badges/badge-team-connector.svg",
    badgeAlt: { ko: "팀 연결고리 뱃지: 두 캐릭터가 퍼즐 케이블을 하트 연결부에 꽂는 모습", en: "Team Connector badge: two characters joining puzzle cables into a heart-shaped node." },
    visualConcept: "Two rounded creatures joining puzzle cables into a heart node.",
  },
  "detail-guardian": {
    id: "detail-guardian",
    displayName: { ko: "디테일 지킴이", en: "Detail Guardian" },
    shortDescription: { ko: "작은 차이를 발견해 전체 만들기를 더 단단하게 해요.", en: "Notices small details that make the whole build stronger." },
    strengthMessage: { ko: "오늘 만들기에서 작은 디테일을 발견해 팀의 결과가 더 안정적이고 완성도 있게 되도록 도왔어요.", en: "During today’s build, you noticed details that helped the team make the result more stable and complete." },
    teacherNote: { ko: "정렬, 측정, 마감, 꼼꼼한 조립과 확인 장면에 어울려요.", en: "Useful for alignment, measurement, cleanup, careful assembly, and quality checking." },
    badgeImagePath: "/badges/badge-detail-guardian.svg",
    badgeAlt: { ko: "디테일 지킴이 뱃지: 자로 두 부품을 맞추는 부엉이 모양 메이커", en: "Detail Guardian badge: an owl-like maker aligning two parts with a ruler." },
    visualConcept: "Original owl-like maker aligning tiny parts with a ruler and shield.",
  },
  "story-speaker": {
    id: "story-speaker",
    displayName: { ko: "이야기 전달자", en: "Story Speaker" },
    shortDescription: { ko: "팀의 과정을 다른 사람이 이해할 수 있는 이야기로 전해요.", en: "Turns the team’s work into a story others can understand." },
    strengthMessage: { ko: "오늘 만들기에서 팀의 아이디어를 설명하고, 다른 사람이 과정을 더 쉽게 이해하도록 도왔어요.", en: "During today’s build, you helped explain the team’s ideas and made the process easier for others to understand." },
    teacherNote: { ko: "발표, 설명, 기록, 질문과 말로 하는 조율 장면에 어울려요.", en: "Useful for presentation, explanation, documentation, questioning, and verbal coordination." },
    badgeImagePath: "/badges/badge-story-speaker.svg",
    badgeAlt: { ko: "이야기 전달자 뱃지: 톱니와 별 말풍선을 만드는 마이크 캐릭터", en: "Story Speaker badge: a microphone character making a speech bubble with a gear and star." },
    visualConcept: "Microphone creature producing a speech bubble with a gear and star.",
  },
  "imagination-engine": {
    id: "imagination-engine",
    displayName: { ko: "상상력 엔진", en: "Imagination Engine" },
    shortDescription: { ko: "이야기와 가능성을 더해 프로젝트를 살아 움직이게 해요.", en: "Adds stories and possibilities that make the project feel alive." },
    strengthMessage: { ko: "오늘 만들기에서 상상력을 더해 첫 시제품 너머의 새로운 모습을 팀이 떠올리도록 도왔어요.", en: "During today’s build, your imagination helped the team see what the project could become beyond the first prototype." },
    teacherNote: { ko: "이야기, 캐릭터, 새로운 쓰임, 세계관과 놀이 확장 장면에 어울려요.", en: "Useful for narrative ideas, character design, creative uses, world-building, and playful extensions." },
    badgeImagePath: "/badges/badge-imagination-engine.svg",
    badgeAlt: { ko: "상상력 엔진 뱃지: 별과 작은 행성 모양 구름을 뿜는 로켓 엔진 캐릭터", en: "Imagination Engine badge: a rocket-engine character releasing star and planet dream clouds." },
    visualConcept: "Rounded rocket engine releasing star, face, and planet-shaped dream clouds.",
  },
};

export const PROTOTYPE_STUDENTS: PrototypeStudent[] = [
  { id: "student-01", groupId: "group-1", name: "서윤", nameEn: "Seoyun" },
  { id: "student-02", groupId: "group-1", name: "지호", nameEn: "Jiho" },
  { id: "student-03", groupId: "group-2", name: "하린", nameEn: "Harin" },
  { id: "student-04", groupId: "group-2", name: "민준", nameEn: "Minjun" },
  { id: "student-05", groupId: "group-3", name: "소율", nameEn: "Soyul" },
  { id: "student-06", groupId: "group-3", name: "도윤", nameEn: "Doyun" },
  { id: "student-07", groupId: "group-4", name: "예린", nameEn: "Yerin" },
  { id: "student-08", groupId: "group-4", name: "현우", nameEn: "Hyunwoo" },
  { id: "student-09", groupId: "group-5", name: "유나", nameEn: "Yuna" },
  { id: "student-10", groupId: "group-5", name: "시우", nameEn: "Siwoo" },
  { id: "student-11", groupId: "group-6", name: "다은", nameEn: "Daeun" },
  { id: "student-12", groupId: "group-6", name: "준서", nameEn: "Junseo" },
  { id: "student-13", groupId: "group-7", name: "채원", nameEn: "Chaewon" },
  { id: "student-14", groupId: "group-7", name: "건우", nameEn: "Geonwoo" },
  { id: "student-15", groupId: "group-8", name: "아라", nameEn: "Ara" },
  { id: "student-16", groupId: "group-8", name: "이안", nameEn: "Ian" },
  { id: "student-17", groupId: "group-9", name: "수빈", nameEn: "Subin" },
  { id: "student-18", groupId: "group-9", name: "태오", nameEn: "Taeo" },
  { id: "student-19", groupId: "group-10", name: "가은", nameEn: "Gaeun" },
  { id: "student-20", groupId: "group-10", name: "재민", nameEn: "Jaemin" },
  { id: "student-21", groupId: "group-11", name: "은채", nameEn: "Eunchae" },
  { id: "student-22", groupId: "group-11", name: "우진", nameEn: "Woojin" },
  { id: "student-23", groupId: "group-12", name: "박아름다운하늘", nameEn: "Areumdaunhaneul Park" },
  { id: "student-24", groupId: "group-12", name: "알렉산드라 김", nameEn: "Alexandra Kim" },
];

const ARCHETYPE_SEQUENCE = Object.keys(STUDENT_ARCHETYPES) as StudentArchetypeId[];

// Prototype-only manual reflection data. This is not an evaluation result.
const PROTOTYPE_BADGE_ASSIGNMENTS: StudentBadgeAssignment[] = PROTOTYPE_STUDENTS.map((student, index) => ({
  studentId: student.id,
  archetypeId: ARCHETYPE_SEQUENCE[index % ARCHETYPE_SEQUENCE.length],
  source: "prototype-manual",
}));

/** Replace this single boundary with teacher-selected or reviewed assignment data later. */
export function getStudentBadgeAssignments(classId: string): StudentBadgeAssignment[] {
  void classId;
  return PROTOTYPE_BADGE_ASSIGNMENTS;
}

export function getPrototypeStudentsForGroup(groupId: string): PrototypeStudent[] {
  return PROTOTYPE_STUDENTS.filter((student) => student.groupId === groupId);
}
