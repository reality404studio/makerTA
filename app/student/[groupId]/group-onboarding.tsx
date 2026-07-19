"use client";

import { useMemo, useState } from "react";
import { BUILD_FORMATS } from "@/lib/constants";
import { FORMAT_EN, questionnaireFor } from "@/lib/onboarding";
import type { Locale } from "@/lib/i18n";
import type { DesignAnswer, GroupState } from "@/lib/types";

export function GroupOnboarding({
  group,
  classId,
  locale,
  onComplete,
}: {
  group: GroupState;
  classId: string;
  locale: Locale;
  onComplete: (group: GroupState) => void;
}) {
  const en = locale === "en";
  const [step, setStep] = useState(1);
  const [groupName, setGroupName] = useState(group.groupName ?? "");
  const [idea, setIdea] = useState("");
  const [suggestion, setSuggestion] = useState<{ formatIds: string[]; question: string }>();
  const [formatId, setFormatId] = useState<string>();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const questions = useMemo(() => formatId ? questionnaireFor(formatId, locale) : [], [formatId, locale]);

  async function getSuggestions() {
    if (!idea.trim()) return;
    setLoading(true); setError(undefined);
    try {
      const response = await fetch("/api/onboarding/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ classId, groupId: group.groupId, idea, locale }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error);
      setSuggestion(body); setStep(3);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : (en ? "Please try again." : "다시 시도해 주세요."));
    } finally { setLoading(false); }
  }

  function pickFormat(nextFormatId: string) {
    setFormatId(nextFormatId); setAnswers({}); setStep(4);
  }

  async function finish() {
    if (!formatId || questions.some((question) => !answers[question.id])) return;
    setLoading(true); setError(undefined);
    const designAnswers: DesignAnswer[] = questions.map((question) => {
      const answerId = answers[question.id];
      const option = question.options.find((candidate) => candidate.id === answerId)!;
      return { questionId: question.id, question: question.label, answerId, answer: option.label, unknown: answerId === "unknown" };
    });
    try {
      const response = await fetch("/api/onboarding/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ classId, groupId: group.groupId, groupName, idea, formatId, answers: designAnswers, locale }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error);
      onComplete(body.group);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : (en ? "Please try again." : "다시 시도해 주세요."));
    } finally { setLoading(false); }
  }

  return (
    <main className="onboarding-page">
      <section className="onboarding-card">
        <div className="onboarding-progress" aria-label={en ? `Step ${step} of 4` : `4단계 중 ${step}단계`}>
          {[1, 2, 3, 4].map((number) => <i className={number <= step ? "active" : ""} key={number} />)}
        </div>
        {step === 1 && <>
          <p className="eyebrow">HELLO, MAKERS</p>
          <h1>{en ? "What should we call your group?" : "우리 모둠 이름은 뭐예요?"}</h1>
          <p>{en ? "A short name is perfect." : "짧고 기억하기 쉬운 이름이면 좋아요."}</p>
          <input className="onboarding-text" autoFocus maxLength={18} value={groupName} onChange={(event) => setGroupName(event.target.value)} placeholder={en ? "Example: Spark Dragons" : "예: 불꽃 용 모둠"} />
          <button className="button button-primary button-wide" disabled={!groupName.trim()} onClick={() => setStep(2)}>{en ? "Next" : "다음"}<span>→</span></button>
        </>}
        {step === 2 && <>
          <p className="eyebrow">YOUR IDEA</p>
          <h1>{en ? "What do you want to build?" : "뭘 만들고 싶어?"}</h1>
          <p>{en ? "One word or one short line is enough." : "한 단어나 한 줄이면 충분해요."}</p>
          <input className="onboarding-text" autoFocus maxLength={40} value={idea} onChange={(event) => setIdea(event.target.value)} placeholder={en ? "A dragon!" : "용이요!"} />
          {error && <p className="notice">{error}</p>}
          <button className="button button-primary button-wide" disabled={!idea.trim() || loading} onClick={getSuggestions}>{loading ? (en ? "Finding movements…" : "어울리는 움직임 찾는 중…") : (en ? "Find its movement" : "움직임 찾아보기")}<span>→</span></button>
        </>}
        {step === 3 && suggestion && <>
          <p className="eyebrow">PICK A MOVEMENT</p>
          <h1>{suggestion.question}</h1>
          <p>{en ? "Tap the motion your group wants to try first." : "우리 모둠이 먼저 만들어 보고 싶은 움직임을 눌러요."}</p>
          <div className="mechanism-choice-grid">
            {suggestion.formatIds.map((id) => {
              const format = BUILD_FORMATS.find((candidate) => candidate.id === id)!;
              const title = en ? FORMAT_EN[id].mechanism : format.mechanism;
              const principle = en ? FORMAT_EN[id].principle : format.principle;
              return <button key={id} onClick={() => pickFormat(id)}><span aria-hidden="true">{id === "wings" ? "↟" : id === "jaw" ? "⌁" : "↻"}</span><b>{title}</b><small>{principle}</small><i>→</i></button>;
            })}
          </div>
        </>}
        {step === 4 && <>
          <p className="eyebrow">PREDICT YOUR DESIGN</p>
          <h1>{en ? "How do you think it will move?" : "어떻게 움직일 것 같아요?"}</h1>
          <p>{en ? "There are no wrong plans here. Pick what your group predicts now." : "틀린 설계는 없어요. 지금 우리 모둠이 예상하는 것을 골라요."}</p>
          <div className="design-question-list">
            {questions.map((question, index) => <fieldset key={question.id}><legend><span>{index + 1}</span>{question.label}</legend><div>{question.options.map((option) => <button type="button" className={answers[question.id] === option.id ? "selected" : ""} onClick={() => setAnswers((current) => ({ ...current, [question.id]: option.id }))} key={option.id}>{option.label}<i>{answers[question.id] === option.id ? "✓" : ""}</i></button>)}</div></fieldset>)}
          </div>
          {error && <p className="notice">{error}</p>}
          <button className="button button-primary button-wide" disabled={questions.some((question) => !answers[question.id]) || loading} onClick={finish}>{loading ? (en ? "Saving the prediction…" : "우리 예측 기록하는 중…") : (en ? "Save our prediction" : "우리 설계로 시작하기")}<span>→</span></button>
        </>}
      </section>
    </main>
  );
}
