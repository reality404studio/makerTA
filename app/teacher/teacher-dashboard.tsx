"use client";
/* eslint-disable @next/next/no-img-element -- live student photos are bounded in-memory data URLs */

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ARCHETYPE_EN,
  blueprintLabel,
  CONCEPT_LABELS_I18N,
  INTERVENTIONS_EN,
  observationLabel,
  STAGE_LABELS_I18N,
  SYMPTOM_LABELS_I18N,
  withClassLocale,
  withLocale,
  type Locale,
} from "@/lib/i18n";
import { BADGE_ARCHETYPES_EN, LESSON_NUMBER, SESSION_DURATION_MINUTES } from "@/lib/constants";
import {
  getPrototypeStudentsForGroup,
  getStudentBadgeAssignments,
  STUDENT_ARCHETYPES,
  type PrototypeStudent,
  type StudentArchetypeDefinition,
} from "@/lib/student-archetypes";
import type { AppState, GroupState, Interaction, TeacherAlert } from "@/lib/types";

const COPY = {
  ko: {
    group: "모둠", intervene: "개입 필요", watch: "지켜보기", progressing: "진행 중",
    noHelp: "아직 오늘의 도움 요청이 없어요.", justNow: "방금 전", ago: "전 기록", stuck: "째 막힘", ready: "준비됨",
    updated: "전 업데이트", tryNow: "지금 이렇게 해보세요", close: "닫기", todayType: "오늘의 유형",
    solved: "✓ 해결", testing: "× 계속 실험", inProgress: "실험 중", helpLevel: "도움", level: "단계",
    emptyLog: "아직 도움 요청이 없어요.", demoReady: "이 모둠은 바로 시연에 사용할 수 있어요.",
    classTypes: "오늘, 우리 팀이 보여 준 강점", badgeIntro: "이 뱃지는 오늘 활동에서 학생이 보여 준 강점을 돌아보는 프로토타입 예시예요. 성적이나 고정된 성격표가 아니에요.",
    discovering: "발견 중", nextChallenge: "다음 도전", assistant: "열린 메이킹 수업 조교", live: "수업 진행 중",
    finding: "강점 여는 중…", prepare: "오늘의 강점 보기", overview: "지금, 우리 반은", total: "전체 모둠",
    classFlow: "수업 흐름", iterate: "고쳐 만들기", needsHelp: "도움이 필요한 곳",
    railCopy: "아이들이 같은 개념에서 막힌 흐름을 모았어요.", tip: "오늘의 관찰 팁",
    tipBody: "정답을 말하기 전, “무엇을 바꿔 봤어?”라고 물으면 아이의 실험이 보여요.",
    design: "설계", designRisk: "설계 흔들림", openTablet: "모둠 태블릿 열기", prototype: "교사 검토 전 · 안정적으로 고정된 데모 배정", teacherNote: "교사 관찰 참고", unassigned: "아직 돌아보기 뱃지가 배정되지 않았어요.",
  },
  en: {
    group: "Group", intervene: "Step in", watch: "Watch", progressing: "On track",
    noHelp: "No help requests yet today.", justNow: "just now", ago: "ago", stuck: "stuck", ready: "Ready",
    updated: "ago", tryNow: "Try this now", close: "Close", todayType: "Today’s maker type",
    solved: "✓ Solved", testing: "× Testing again", inProgress: "Experimenting", helpLevel: "Help level", level: "",
    emptyLog: "No help requests yet.", demoReady: "This group is ready for a live demo.",
    classTypes: "Strengths our teams showed today", badgeIntro: "These prototype badges reflect strengths students demonstrated during today’s activity. They are not grades or permanent personality labels.",
    discovering: "Still discovering", nextChallenge: "Next challenge", assistant: "Teaching assistant for open making", live: "Class in progress",
    finding: "Opening strengths…", prepare: "View today’s strengths", overview: "What’s happening now", total: "All groups",
    classFlow: "Class flow", iterate: "Test & improve", needsHelp: "Where help is needed",
    railCopy: "Signals from groups getting stuck on the same idea.", tip: "Observation tip",
    tipBody: "Before giving an answer, ask “What did you change?” The experiment will become visible.",
    design: "Design", designRisk: "Design wobble", openTablet: "Open group tablet", prototype: "Teacher review pending · stable demo assignments", teacherNote: "Teacher observation note", unassigned: "Reflection badge not assigned yet.",
  },
} as const;

function groupNumber(groupId: string) { return Number(groupId.split("-")[1]); }
function minutesSince(timestamp?: string) { return timestamp ? Math.max(0, Math.floor((Date.now() - new Date(timestamp).getTime()) / 60_000)) : 0; }
function timeAgo(timestamp: string | undefined, locale: Locale) {
  const minutes = minutesSince(timestamp);
  if (minutes < 1) return COPY[locale].justNow;
  if (minutes < 60) return locale === "en" ? `${minutes} min` : `${minutes}분`;
  const hours = Math.floor(minutes / 60);
  return locale === "en" ? `${hours} hr ${minutes % 60} min` : `${hours}시간 ${minutes % 60}분`;
}
function severityFor(groupId: string, alerts: TeacherAlert[]) { return alerts.find((alert) => alert.groupId === groupId)?.severity ?? "clear"; }
function groupTitle(group: GroupState, locale: Locale) { return group.groupName || (locale === "en" ? `${COPY.en.group} ${groupNumber(group.groupId)}` : `${groupNumber(group.groupId)}${COPY.ko.group}`); }
function designSummary(group: GroupState) {
  if (!group.designSpec) return null;
  const moving = group.designSpec.answers.find((answer) => answer.questionId === "moving_part")?.answer;
  const returning = group.designSpec.answers.find((answer) => answer.questionId === "return")?.answer;
  return [moving, returning].filter(Boolean).join(" · ");
}

function GroupCard({ group, logs, severity, onClick, locale }: { group: GroupState; logs: Interaction[]; severity: "watch" | "intervene" | "clear"; onClick: () => void; locale: Locale }) {
  const c = COPY[locale];
  const latest = logs[0];
  const conceptLabels = CONCEPT_LABELS_I18N[locale];
  return (
    <button className={`group-card status-${severity}`} onClick={onClick}>
      <div className="group-card-topline">
        <span className="group-name"><i />{groupTitle(group, locale)}</span>
        <span className={`status-label ${severity}`}>{severity === "intervene" ? c.intervene : severity === "watch" ? c.watch : c.progressing}</span>
      </div>
      <h3>{blueprintLabel(group.blueprint, locale)}</h3>
      <div className="card-meta-row">
        <span>{STAGE_LABELS_I18N[locale][group.currentStage]}</span>
        {group.activeConcept && <span className={`concept-chip concept-tag-${group.activeConcept}`}>{conceptLabels[group.activeConcept]}</span>}
        {group.designRisk && <span className="design-risk-tag">{c.designRisk}</span>}
      </div>
      {group.designSpec && <p className="card-design-line"><b>{c.design}</b> · {designSummary(group)}</p>}
      <div className="card-divider" />
      <p className="last-summary">{latest ? observationLabel(latest.aiResponse.observation, locale) : c.noHelp}</p>
      <div className="card-foot">
        <span>{group.stuckSince ? (locale === "en" ? `${timeAgo(group.stuckSince, locale)} ${c.stuck}` : `${timeAgo(group.stuckSince, locale)}${c.stuck}`) : latest ? `${timeAgo(latest.timestamp, locale)} ${c.ago}` : c.ready}</span>
        <span className="card-arrow" aria-hidden="true">↗</span>
      </div>
    </button>
  );
}

function AlertItem({ alert, group, locale }: { alert: TeacherAlert; group?: GroupState; locale: Locale }) {
  const [open, setOpen] = useState(alert.severity === "intervene");
  const c = COPY[locale];
  const concept = group?.activeConcept;
  const englishSummary = group && concept
    ? `Group ${groupNumber(group.groupId)} has been stuck on ${CONCEPT_LABELS_I18N.en[concept]} for ${minutesSince(group.stuckSince)} min`
    : `Group ${groupNumber(alert.groupId)} needs a closer look`;
  return (
    <article className={`alert-item alert-${alert.severity}`}>
      <button className="alert-head" onClick={() => setOpen((value) => !value)}>
        <span className="alert-icon" aria-hidden="true">{alert.severity === "intervene" ? "!" : "·"}</span>
        <span><b>{locale === "en" ? englishSummary : alert.summary}</b><small>{timeAgo(alert.timestamp, locale)} {c.updated}</small></span>
        <span className="chevron" aria-hidden="true">{open ? "⌃" : "⌄"}</span>
      </button>
      {open && <div className="alert-advice"><span>{c.tryNow}</span><p>{locale === "en" && concept ? INTERVENTIONS_EN[concept] : alert.suggestedIntervention}</p></div>}
    </article>
  );
}

function englishBadgeEvidence(group: GroupState, logs: Interaction[]) {
  if (!logs.length) return "This group is ready to turn its first question into an experiment.";
  if (group.badge && BADGE_ARCHETYPES_EN.includes(group.badge.archetype as (typeof BADGE_ARCHETYPES_EN)[number])) return group.badge.evidence;
  const evidenceLog = logs.find((log) => log.studentTextEn || log.studentText);
  const action = evidenceLog?.studentTextEn ?? evidenceLog?.studentText;
  const failed = logs.filter((log) => log.experimentResult === "failed").length;
  const concepts = [...new Set(logs.flatMap((log) => log.conceptTags))].map((tag) => CONCEPT_LABELS_I18N.en[tag]);
  const archetype = group.badge?.archetype;
  if (action && archetype === "뜻밖의 발견자") return `“${action}” — They deliberately tested the unexpected motion again and turned it into a new gesture.`;
  if (action && archetype === "대담한 재설계자") return `“${action}” — They changed the build order itself to solve the problem.`;
  if (action) return `“${action}” — This specific test changed what the group tried next.`;
  if (archetype === "끈질긴 검증가") return `They recorded ${failed} failed ${concepts[0]} experiments—and still carried out the next test.`;
  if (archetype === "연결의 탐험가") return `They tested ${concepts.slice(0, 3).join(", ")} in the same build and compared how each one changed the motion.`;
  const observation = observationLabel(logs[0].aiResponse.observation, "en");
  return `They recorded the concrete change “${observation}” and used it to choose the next experiment.`;
}

function LogDrawer({ group, logs, onClose, locale, classId }: { group: GroupState; logs: Interaction[]; onClose: () => void; locale: Locale; classId: string }) {
  const c = COPY[locale];
  const conceptLabels = CONCEPT_LABELS_I18N[locale];
  const [expandedPhoto, setExpandedPhoto] = useState<string | null>(null);
  return (
    <div className="drawer-backdrop" onMouseDown={onClose}>
      <aside className="log-drawer" onMouseDown={(event) => event.stopPropagation()} aria-label={`${groupTitle(group, locale)} log`}>
        <button className="close-button" onClick={onClose} aria-label={c.close}>×</button>
        <p className="eyebrow">GROUP {String(groupNumber(group.groupId)).padStart(2, "0")}</p>
        <h2>{blueprintLabel(group.blueprint, locale)}</h2>
        <div className="drawer-pills"><span>{STAGE_LABELS_I18N[locale][group.currentStage]}</span>{group.activeConcept && <span className={`concept-chip concept-tag-${group.activeConcept}`}>{conceptLabels[group.activeConcept]}</span>}</div>
        {group.designSpec && <details className="design-details"><summary>{c.design}{group.designRisk && <span className="design-risk-tag">{c.designRisk}</span>}<i>⌄</i></summary><p><b>{group.designSpec.skin} · {group.designSpec.mechanism}</b></p><ul>{group.designSpec.answers.map((answer) => <li key={answer.questionId}><span>{answer.question}</span><b>{answer.answer}</b></li>)}</ul></details>}
        <Link className="drawer-tablet-link" href={withClassLocale(`/student/${group.groupId}`, locale, classId)}>{c.openTablet}<span>↗</span></Link>
        {group.badge && <div className="drawer-badge"><span>{c.todayType}</span><strong>{locale === "en" ? ARCHETYPE_EN[group.badge.archetype] ?? group.badge.archetype : group.badge.archetype}</strong><p>{locale === "en" ? englishBadgeEvidence(group, logs) : group.badge.evidence}</p></div>}
        <div className="timeline">
          {logs.length ? logs.map((log) => (
            <article className="timeline-item" key={log.id}>
              <div className={`timeline-dot level-${log.escalationLevel}`} />
              <div className="timeline-content">
                <div className="timeline-meta"><span>{SYMPTOM_LABELS_I18N[locale][log.symptom]}</span><time>{new Date(log.timestamp).toLocaleTimeString(locale === "en" ? "en-US" : "ko-KR", { hour: "2-digit", minute: "2-digit" })}</time></div>
                {log.photoUrl && <button className="timeline-photo-button" onClick={() => setExpandedPhoto(log.photoUrl ?? null)} aria-label={locale === "en" ? "Enlarge the student photo" : "학생 사진 크게 보기"}><img src={log.photoUrl} alt={locale === "en" ? "Student robot at this help request" : "도움 요청 당시 학생 로봇"} /></button>}
                <p>{observationLabel(log.aiResponse.observation, locale)}</p>
                <div className="timeline-tags">
                  {log.conceptTags.map((tag) => <span className={`concept-chip concept-tag-${tag}`} key={tag}>{conceptLabels[tag]}</span>)}
                  <span>{log.experimentResult === "worked" ? c.solved : log.experimentResult === "failed" ? c.testing : c.inProgress}</span>
                  {log.escalationLevel > 0 && <span>{c.helpLevel} {log.escalationLevel + 1}{c.level}</span>}
                </div>
              </div>
            </article>
          )) : <div className="empty-log"><span>○</span><p>{c.emptyLog}<br />{c.demoReady}</p></div>}
        </div>
        {expandedPhoto && <div className="photo-lightbox" onMouseDown={() => setExpandedPhoto(null)}><button onClick={() => setExpandedPhoto(null)} aria-label={c.close}>×</button><img src={expandedPhoto} alt={locale === "en" ? "Enlarged student robot" : "학생 로봇 크게 보기"} onMouseDown={(event) => event.stopPropagation()} /></div>}
      </aside>
    </div>
  );
}

function StudentArchetypeBadge({ definition, locale }: { definition: StudentArchetypeDefinition; locale: Locale }) {
  const [imageFailed, setImageFailed] = useState(false);
  return <figure className="student-badge-figure">
    <div className="badge-art-shell">
      {imageFailed
        ? <span className="badge-art-fallback" aria-hidden="true">✦</span>
        : <img className="badge-art" src={definition.badgeImagePath} alt={definition.badgeAlt[locale]} onError={() => setImageFailed(true)} />}
    </div>
    <figcaption>{definition.displayName[locale]}</figcaption>
  </figure>;
}

function StudentReflectionCard({ student, definition, locale }: { student: PrototypeStudent; definition?: StudentArchetypeDefinition; locale: Locale }) {
  const c = COPY[locale];
  if (!definition) return <article className="student-reflection-card is-unassigned"><span className="badge-art-fallback" aria-hidden="true">○</span><div><h4>{locale === "en" ? student.nameEn : student.name}</h4><p>{c.unassigned}</p></div></article>;
  return <article className="student-reflection-card">
    <StudentArchetypeBadge definition={definition} locale={locale} />
    <div className="student-reflection-copy">
      <h4>{locale === "en" ? student.nameEn : student.name}</h4>
      <p className="archetype-description">{definition.shortDescription[locale]}</p>
      <p className="strength-message">{definition.strengthMessage[locale]}</p>
      <details><summary>{c.teacherNote}<span aria-hidden="true">⌄</span></summary><p>{definition.teacherNote[locale]}</p></details>
    </div>
  </article>;
}

function BadgeGallery({ state, onClose, locale, classId }: { state: AppState; onClose: () => void; locale: Locale; classId: string }) {
  const c = COPY[locale];
  const assignmentByStudent = new Map(getStudentBadgeAssignments(classId).map((assignment) => [assignment.studentId, assignment]));
  return (
    <div className="badge-overlay" onMouseDown={onClose}><section className="badge-gallery" role="dialog" aria-modal="true" aria-labelledby="reflection-title" onMouseDown={(event) => event.stopPropagation()}>
      <button className="close-button" onClick={onClose} aria-label={c.close}>×</button>
      <p className="eyebrow">CLASS REFLECTION</p><h2 id="reflection-title">{c.classTypes}</h2><p className="badge-intro">{c.badgeIntro}</p><p className="prototype-note"><span aria-hidden="true">◇</span>{c.prototype}</p>
      <div className="team-reflection-list">{state.groups.map((group) => {
        const students = getPrototypeStudentsForGroup(group.groupId);
        return <section className="team-reflection" key={group.groupId} aria-labelledby={`reflection-${group.groupId}`}>
          <header><div><span>{String(groupNumber(group.groupId)).padStart(2, "0")}</span><h3 id={`reflection-${group.groupId}`}>{groupTitle(group, locale)}</h3></div><p>{blueprintLabel(group.blueprint, locale)}</p></header>
          <div className="student-reflection-grid">{students.map((student) => {
            const assignment = assignmentByStudent.get(student.id);
            const definition = assignment ? STUDENT_ARCHETYPES[assignment.archetypeId] : undefined;
            return <StudentReflectionCard key={student.id} student={student} definition={definition} locale={locale} />;
          })}</div>
        </section>;
      })}</div>
    </section></div>
  );
}

export function TeacherDashboard({ initialState, locale, classId }: { initialState: AppState; locale: Locale; classId: string }) {
  const c = COPY[locale];
  const [state, setState] = useState(initialState);
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [showBadges, setShowBadges] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date(initialState.generatedAt).getTime());
  useEffect(() => {
    const stateUrl = classId === "sample" ? "/api/state" : `/api/state?classId=${encodeURIComponent(classId)}`;
    const poll = window.setInterval(async () => {
      try { const response = await fetch(stateUrl, { cache: "no-store" }); if (response.ok) setState(await response.json()); setCurrentTime(Date.now()); } catch { /* keep the last good snapshot */ }
    }, 5_000);
    return () => window.clearInterval(poll);
  }, [classId]);
  const logsByGroup = useMemo(() => Object.fromEntries(state.groups.map((group) => [group.groupId, state.interactions.filter((log) => log.groupId === group.groupId).sort((a, b) => b.timestamp.localeCompare(a.timestamp))])), [state]);
  const interventionCount = state.alerts.filter((alert) => alert.severity === "intervene").length;
  const watchCount = state.alerts.filter((alert) => alert.severity === "watch").length;
  const selected = state.groups.find((group) => group.groupId === selectedGroup);
  const elapsedMinutes = Math.max(0, Math.floor((currentTime - new Date(state.generatedAt).getTime()) / 60_000));
  const remainingMinutes = Math.max(0, SESSION_DURATION_MINUTES - elapsedMinutes);

  return (
    <main className="teacher-page">
      <header className="teacher-header">
        <Link className="teacher-brand" href={withLocale("/", locale)}><span className="brand-mini">✦</span><span>Maker TA<small>{c.assistant}</small></span></Link>
        <div className="class-live"><i />{c.live} <span>·</span> {locale === "en" ? `Lesson ${LESSON_NUMBER}` : `${LESSON_NUMBER}차시`}</div>
        <button className="button button-dark" onClick={() => setShowBadges(true)}><span aria-hidden="true">✦</span>{c.prepare}</button>
      </header>
      <div className="teacher-shell">
        <section className="dashboard-main">
          <div className="dashboard-title-row"><div><p className="eyebrow">CLASSROOM OVERVIEW</p><h1>{c.overview}</h1></div><div className="summary-stats"><div><strong>{state.groups.length}</strong><span>{c.total}</span></div><div className="stat-amber"><strong>{watchCount}</strong><span>{c.watch}</span></div><div className="stat-red"><strong>{interventionCount}</strong><span>{c.intervene}</span></div></div></div>
          <div className="stage-strip"><span>{c.classFlow}</span><div className="stage-track"><i className="done" /><i className="done" /><i className="active" /><i /><i /></div><b>{c.iterate}</b><small>{locale === "en" ? `${remainingMinutes} min left` : `${remainingMinutes}분 남음`}</small></div>
          <div className="group-grid">{state.groups.map((group) => <GroupCard key={group.groupId} group={group} logs={logsByGroup[group.groupId]} severity={severityFor(group.groupId, state.alerts)} onClick={() => setSelectedGroup(group.groupId)} locale={locale} />)}</div>
        </section>
        <aside className="alert-rail">
          <div className="rail-heading"><div><p className="eyebrow">LIVE SIGNALS</p><h2>{c.needsHelp}</h2></div><span>{state.alerts.length}</span></div><p className="rail-copy">{c.railCopy}</p>
          <div className="alert-list">{state.alerts.map((alert) => <AlertItem alert={alert} group={state.groups.find((group) => group.groupId === alert.groupId)} locale={locale} key={alert.id} />)}</div>
          <div className="teacher-tip"><span aria-hidden="true">☼</span><div><b>{c.tip}</b><p>{c.tipBody}</p></div></div>
        </aside>
      </div>
      {selected && <LogDrawer group={selected} logs={logsByGroup[selected.groupId]} onClose={() => setSelectedGroup(null)} locale={locale} classId={classId} />}
      {showBadges && <BadgeGallery state={state} onClose={() => setShowBadges(false)} locale={locale} classId={classId} />}
    </main>
  );
}
