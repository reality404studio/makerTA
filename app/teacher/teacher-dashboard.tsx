"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CONCEPT_LABELS, STAGE_LABELS, SYMPTOMS } from "@/lib/constants";
import type { AppState, GroupState, Interaction, TeacherAlert } from "@/lib/types";

function groupNumber(groupId: string) {
  return Number(groupId.split("-")[1]);
}

function timeAgo(timestamp?: string) {
  if (!timestamp) return "방금 전";
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(timestamp).getTime()) / 60_000));
  if (minutes < 1) return "방금 전";
  if (minutes < 60) return `${minutes}분`;
  return `${Math.floor(minutes / 60)}시간 ${minutes % 60}분`;
}

function severityFor(groupId: string, alerts: TeacherAlert[]) {
  return alerts.find((alert) => alert.groupId === groupId)?.severity ?? "clear";
}

function GroupCard({
  group,
  logs,
  severity,
  onClick,
}: {
  group: GroupState;
  logs: Interaction[];
  severity: "watch" | "intervene" | "clear";
  onClick: () => void;
}) {
  const latest = logs[0];
  return (
    <button className={`group-card status-${severity}`} onClick={onClick}>
      <div className="group-card-topline">
        <span className="group-name"><i />{groupNumber(group.groupId)}모둠</span>
        <span className={`status-label ${severity}`}>
          {severity === "intervene" ? "개입 필요" : severity === "watch" ? "지켜보기" : "진행 중"}
        </span>
      </div>
      <h3>{group.blueprint}</h3>
      <div className="card-meta-row">
        <span>{STAGE_LABELS[group.currentStage]}</span>
        {group.activeConcept && (
          <span className={`concept-chip concept-tag-${group.activeConcept}`}>
            {CONCEPT_LABELS[group.activeConcept]}
          </span>
        )}
      </div>
      <div className="card-divider" />
      <p className="last-summary">
        {latest?.aiResponse.observation ?? "아직 오늘의 도움 요청이 없어요."}
      </p>
      <div className="card-foot">
        <span>{group.stuckSince ? `${timeAgo(group.stuckSince)}째 막힘` : latest ? `${timeAgo(latest.timestamp)} 전 기록` : "준비됨"}</span>
        <span className="card-arrow" aria-hidden="true">↗</span>
      </div>
    </button>
  );
}

function AlertItem({ alert }: { alert: TeacherAlert }) {
  const [open, setOpen] = useState(alert.severity === "intervene");
  return (
    <article className={`alert-item alert-${alert.severity}`}>
      <button className="alert-head" onClick={() => setOpen((value) => !value)}>
        <span className="alert-icon" aria-hidden="true">{alert.severity === "intervene" ? "!" : "·"}</span>
        <span><b>{alert.summary}</b><small>{timeAgo(alert.timestamp)} 전 업데이트</small></span>
        <span className="chevron" aria-hidden="true">{open ? "⌃" : "⌄"}</span>
      </button>
      {open && (
        <div className="alert-advice">
          <span>지금 이렇게 해보세요</span>
          <p>{alert.suggestedIntervention}</p>
        </div>
      )}
    </article>
  );
}

function LogDrawer({
  group,
  logs,
  onClose,
}: {
  group: GroupState;
  logs: Interaction[];
  onClose: () => void;
}) {
  return (
    <div className="drawer-backdrop" onMouseDown={onClose}>
      <aside className="log-drawer" onMouseDown={(event) => event.stopPropagation()} aria-label={`${groupNumber(group.groupId)}모둠 기록`}>
        <button className="close-button" onClick={onClose} aria-label="닫기">×</button>
        <p className="eyebrow">GROUP {String(groupNumber(group.groupId)).padStart(2, "0")}</p>
        <h2>{group.blueprint}</h2>
        <div className="drawer-pills">
          <span>{STAGE_LABELS[group.currentStage]}</span>
          {group.activeConcept && <span className={`concept-chip concept-tag-${group.activeConcept}`}>{CONCEPT_LABELS[group.activeConcept]}</span>}
        </div>
        {group.badge && (
          <div className="drawer-badge">
            <span>오늘의 유형</span><strong>{group.badge.archetype}</strong><p>{group.badge.evidence}</p>
          </div>
        )}
        <div className="timeline">
          {logs.length ? logs.map((log) => (
            <article className="timeline-item" key={log.id}>
              <div className={`timeline-dot level-${log.escalationLevel}`} />
              <div className="timeline-content">
                <div className="timeline-meta">
                  <span>{SYMPTOMS.find((item) => item.id === log.symptom)?.label}</span>
                  <time>{new Date(log.timestamp).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })}</time>
                </div>
                <p>{log.aiResponse.observation}</p>
                <div className="timeline-tags">
                  {log.conceptTags.map((tag) => <span className={`concept-chip concept-tag-${tag}`} key={tag}>{CONCEPT_LABELS[tag]}</span>)}
                  <span>{log.experimentResult === "worked" ? "✓ 해결" : log.experimentResult === "failed" ? "× 계속 실험" : "실험 중"}</span>
                  {log.escalationLevel > 0 && <span>도움 {log.escalationLevel + 1}단계</span>}
                </div>
              </div>
            </article>
          )) : <div className="empty-log"><span>○</span><p>아직 도움 요청이 없어요.<br />이 모둠은 바로 시연에 사용할 수 있어요.</p></div>}
        </div>
      </aside>
    </div>
  );
}

function BadgeGallery({ state, onClose }: { state: AppState; onClose: () => void }) {
  return (
    <div className="badge-overlay">
      <section className="badge-gallery">
        <button className="close-button" onClick={onClose} aria-label="닫기">×</button>
        <p className="eyebrow">PRESENTATION READY</p>
        <h2>우리 반의 오늘의 유형</h2>
        <p className="badge-intro">성격표가 아니에요. 오늘 실제로 한 행동에서 발견한 메이커의 모습이에요.</p>
        <div className="badge-grid">
          {state.groups.map((group) => (
            <article className="badge-card" key={group.groupId}>
              <span>{groupNumber(group.groupId)}모둠</span>
              <h3>{group.badge?.archetype ?? "발견 중"}</h3>
              <p>{group.badge?.evidence}</p>
              <small>다음 도전</small>
              <b>{group.badge?.nextChallenge}</b>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export function TeacherDashboard({ initialState }: { initialState: AppState }) {
  const [state, setState] = useState(initialState);
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [showBadges, setShowBadges] = useState(false);
  const [badgeLoading, setBadgeLoading] = useState(false);
  useEffect(() => {
    const poll = window.setInterval(async () => {
      try {
        const response = await fetch("/api/state", { cache: "no-store" });
        if (response.ok) setState(await response.json());
      } catch {
        // Keep the last good classroom snapshot visible.
      }
    }, 5_000);
    return () => window.clearInterval(poll);
  }, []);

  const logsByGroup = useMemo(() => Object.fromEntries(state.groups.map((group) => [
    group.groupId,
    state.interactions.filter((log) => log.groupId === group.groupId).sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
  ])), [state]);
  const interventionCount = state.alerts.filter((alert) => alert.severity === "intervene").length;
  const watchCount = state.alerts.filter((alert) => alert.severity === "watch").length;
  const selected = state.groups.find((group) => group.groupId === selectedGroup);

  async function prepareBadges() {
    setBadgeLoading(true);
    try {
      await fetch("/api/badges", { method: "POST" });
      const fresh = await fetch("/api/state", { cache: "no-store" });
      if (fresh.ok) setState(await fresh.json());
      setShowBadges(true);
    } finally {
      setBadgeLoading(false);
    }
  }

  return (
    <main className="teacher-page">
      <header className="teacher-header">
        <Link className="teacher-brand" href="/"><span className="brand-mini">✦</span><span>Maker TA<small>열린 메이킹 수업 조교</small></span></Link>
        <div className="class-live"><i />수업 진행 중 <span>·</span> 3차시</div>
        <button className="button button-dark" onClick={prepareBadges} disabled={badgeLoading}>
          <span aria-hidden="true">✦</span>{badgeLoading ? "유형 찾는 중…" : "발표 준비"}
        </button>
      </header>

      <div className="teacher-shell">
        <section className="dashboard-main">
          <div className="dashboard-title-row">
            <div><p className="eyebrow">CLASSROOM OVERVIEW</p><h1>지금, 우리 반은</h1></div>
            <div className="summary-stats">
              <div><strong>{state.groups.length}</strong><span>전체 모둠</span></div>
              <div className="stat-amber"><strong>{watchCount}</strong><span>지켜보기</span></div>
              <div className="stat-red"><strong>{interventionCount}</strong><span>개입 필요</span></div>
            </div>
          </div>
          <div className="stage-strip">
            <span>수업 흐름</span>
            <div className="stage-track"><i className="done" /><i className="done" /><i className="active" /><i /><i /></div>
            <b>고쳐 만들기</b><small>47분 남음</small>
          </div>
          <div className="group-grid">
            {state.groups.map((group) => (
              <GroupCard key={group.groupId} group={group} logs={logsByGroup[group.groupId]} severity={severityFor(group.groupId, state.alerts)} onClick={() => setSelectedGroup(group.groupId)} />
            ))}
          </div>
        </section>

        <aside className="alert-rail">
          <div className="rail-heading"><div><p className="eyebrow">LIVE SIGNALS</p><h2>도움이 필요한 곳</h2></div><span>{state.alerts.length}</span></div>
          <p className="rail-copy">아이들이 같은 개념에서 막힌 흐름을 모았어요.</p>
          <div className="alert-list">
            {state.alerts.map((alert) => <AlertItem alert={alert} key={alert.id} />)}
          </div>
          <div className="teacher-tip"><span aria-hidden="true">☼</span><div><b>오늘의 관찰 팁</b><p>정답을 말하기 전, “무엇을 바꿔 봤어?”라고 물으면 아이의 실험이 보여요.</p></div></div>
        </aside>
      </div>

      {selected && <LogDrawer group={selected} logs={logsByGroup[selected.groupId]} onClose={() => setSelectedGroup(null)} />}
      {showBadges && <BadgeGallery state={state} onClose={() => setShowBadges(false)} />}
    </main>
  );
}
