"use client";

import { useState } from "react";
import Link from "next/link";
import { DEFAULT_TEACHER_CALL_MINUTES, TEACHER_CALL_OPTIONS } from "@/lib/constants";
import { withClassLocale, withLocale, type Locale } from "@/lib/i18n";
import type { AppState } from "@/lib/types";

export function NewClassSetup({ locale }: { locale: Locale }) {
  const en = locale === "en";
  const [groupCount, setGroupCount] = useState(4);
  const [includeLesson1, setIncludeLesson1] = useState(true);
  const [teacherCallMinutes, setTeacherCallMinutes] = useState<number>(DEFAULT_TEACHER_CALL_MINUTES);
  const [created, setCreated] = useState<AppState>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  async function create() {
    setLoading(true); setError(undefined);
    try {
      const response = await fetch("/api/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupCount, includeLesson1, teacherCallMinutes }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || (en ? "Could not create the class." : "수업을 만들지 못했어요."));
      setCreated(body.state);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : (en ? "Please try again." : "다시 시도해 주세요."));
    } finally {
      setLoading(false);
    }
  }

  if (created) return (
    <main className="setup-page">
      <section className="setup-card setup-ready">
        <span className="brand-mark" aria-hidden="true">✦</span>
        <p className="eyebrow">CLASS READY</p>
        <h1>{en ? "Your class is ready." : "새 수업이 준비됐어요."}</h1>
        <p>{en ? "Open the teacher view here, then give each group its tablet link." : "선생님 화면을 열고, 각 모둠에는 자기 태블릿 링크를 열어 주세요."}</p>
        <Link className="button button-primary button-large" href={withClassLocale("/teacher", locale, created.classId)}>{en ? "Open teacher dashboard" : "선생님 대시보드 열기"}<span>→</span></Link>
        <div className="group-launch-grid">
          {created.groups.map((group, index) => <Link key={group.groupId} href={withClassLocale(`/student/${group.groupId}`, locale, created.classId)}>{en ? `Group ${index + 1}` : `${index + 1}모둠`}<span>→</span></Link>)}
        </div>
      </section>
    </main>
  );

  return (
    <main className="setup-page">
      <section className="setup-card">
        <Link className="setup-back" href={withLocale("/", locale)}>← {en ? "Home" : "처음으로"}</Link>
        <p className="eyebrow">NEW MAKING CLASS</p>
        <h1>{en ? "Start a new class" : "새 수업 시작하기"}</h1>
        <p className="setup-intro">{en ? "Set the classroom rhythm once. Groups will choose what they want to build on their tablets." : "수업의 리듬만 한 번 정하세요. 만들고 싶은 것은 아이들이 태블릿에서 직접 고릅니다."}</p>
        <label className="setup-field">
          <span>{en ? "Number of groups" : "모둠 수"}<small>{en ? "2–12 groups" : "2–12개"}</small></span>
          <input type="number" min={2} max={12} value={groupCount} onChange={(event) => setGroupCount(Math.max(2, Math.min(12, Number(event.target.value))))} />
        </label>
        <label className="setup-toggle">
          <span><b>{en ? "Include Lesson 1" : "1차시 응원봇 고장 실험 포함"}</b><small>{en ? "Begin with the Cheer-bot breaking experiments" : "응원봇을 일부러 고장 내며 원인을 찾는 활동부터 시작해요."}</small></span>
          <input type="checkbox" checked={includeLesson1} onChange={(event) => setIncludeLesson1(event.target.checked)} />
        </label>
        <fieldset className="threshold-field">
          <legend>{en ? "Call the teacher after" : "교사 호출 기준"}<small>{en ? "Default: 10 minutes" : "기본 10분"}</small></legend>
          <div>{TEACHER_CALL_OPTIONS.map((minutes) => <button type="button" className={teacherCallMinutes === minutes ? "selected" : ""} onClick={() => setTeacherCallMinutes(minutes)} key={minutes}>{minutes}{en ? " min" : "분"}</button>)}</div>
          <p>{en ? "Watch begins near 40%; principle explanation near 80%. Failure-count triggers stay the same." : "약 40%부터 지켜보기, 약 80%부터 원리 설명으로 올라가요. 실패 횟수 기준은 그대로예요."}</p>
        </fieldset>
        <aside className="kit-card"><span aria-hidden="true">▦</span><div><b>{en ? "Class kit" : "수업 키트"}</b><p>ESP32 + servo ×1 + 3 wires</p></div></aside>
        {error && <p className="notice">{error}</p>}
        <button className="button button-primary button-wide" disabled={loading} onClick={create}>{loading ? (en ? "Creating…" : "수업 만드는 중…") : (en ? "Create class" : "수업 만들기")}<span>→</span></button>
      </section>
    </main>
  );
}
