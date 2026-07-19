export type ConceptTag =
  | "power"
  | "circuit"
  | "chip"
  | "center_of_mass"
  | "torque"
  | "pivot_support_return";

export type Symptom =
  | "not_moving"
  | "twitch_only"
  | "wrong_direction"
  | "too_small"
  | "no_return"
  | "sagging"
  | "weird_noise";

export type SocraticResponse = {
  observation: string;
  hypothesisChoices: [string, string, string];
  nextExperiment: string;
  confidence: "high" | "medium" | "low";
};

export type Interaction = {
  id: string;
  groupId: string;
  timestamp: string;
  symptom: Symptom;
  studentText?: string;
  studentTextEn?: string;
  photoUrl?: string;
  aiResponse: SocraticResponse;
  selectedHypothesis?: number | "dont_know";
  experimentResult?: "worked" | "failed";
  conceptTags: ConceptTag[];
  resolved: boolean;
  escalationLevel: 0 | 1 | 2;
};

export type Stage =
  | "assemble_kit"
  | "design"
  | "build"
  | "iterate"
  | "present";

export type Badge = {
  archetype: string;
  evidence: string;
  nextChallenge: string;
};

export type DesignQuestionId = "moving_part" | "servo_position" | "support" | "return";

export type DesignAnswer = {
  questionId: DesignQuestionId;
  question: string;
  answerId: string;
  answer: string;
  unknown: boolean;
};

export type DesignSpec = {
  idea: string;
  formatId: string;
  mechanism: string;
  skin: string;
  answers: DesignAnswer[];
};

export type BuildChecklist = {
  designConfirmed: boolean;
  wiringConnected: boolean;
  structureBuilt: boolean;
};

export type GroupState = {
  groupId: string;
  groupName?: string;
  blueprint: string;
  currentStage: Stage;
  stuckSince?: string;
  activeConcept?: ConceptTag;
  designSpec?: DesignSpec;
  designRisk?: boolean;
  checklist?: BuildChecklist;
  badge?: Badge;
};

export type TeacherAlert = {
  id: string;
  groupId: string;
  severity: "watch" | "intervene";
  summary: string;
  suggestedIntervention: string;
  timestamp: string;
};

export type BuildFormat = {
  id: string;
  mechanism: string;
  principle: string;
  skins: string[];
  difficulty: "easy" | "medium" | "challenge";
};

export type AppState = {
  classId: string;
  generatedAt: string;
  settings: {
    groupCount: number;
    includeLesson1: boolean;
    teacherCallMinutes: number;
  };
  groups: GroupState[];
  interactions: Interaction[];
  alerts: TeacherAlert[];
  buildFormats: BuildFormat[];
};
