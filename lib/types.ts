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

export type GroupState = {
  groupId: string;
  blueprint: string;
  currentStage: Stage;
  stuckSince?: string;
  activeConcept?: ConceptTag;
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
  generatedAt: string;
  groups: GroupState[];
  interactions: Interaction[];
  alerts: TeacherAlert[];
  buildFormats: BuildFormat[];
};
