"use client";
/* eslint-disable @next/next/no-img-element -- live camera previews use bounded in-memory data URLs */

import { useRef, useState } from "react";
import Link from "next/link";
import { SYMPTOMS } from "@/lib/constants";
import { blueprintLabel, STAGE_LABELS_I18N, SYMPTOM_LABELS_I18N, withClassLocale, withLocale, type Locale } from "@/lib/i18n";
import type { BuildChecklist, GroupState, Interaction, Symptom } from "@/lib/types";
import { GroupOnboarding } from "./group-onboarding";

type Phase = "idle" | "symptom" | "loading" | "reply" | "resolved";

const COPY = {
  ko: {
    group: "모둠", saving: "기록 중", journey: "오늘의 여정", steps: ["응원봇", "설계", "만들기", "고쳐 만들기", "발표"],
    hero: <>막힌 건 실패가 아니라,<br /><em>발견 직전의 신호</em>예요.</>,
    heroBody: <>어디가 이상한지 사진으로 보여주세요.<br />정답 대신, 우리가 해볼 다음 실험을 함께 찾을게요.</>,
    help: "도움 요청하기", takePhoto: "로봇 사진을 찍어요", noPhoto: "사진 없이 증상부터 고르기", history: "오늘 우리 모둠의 실험 기록",
    describe: "지금 어떤 모습인가요?", pick: "가장 비슷한 걸 하나 골라주세요.", pickHelp: "정확하지 않아도 괜찮아요. 관찰한 그대로 고르면 돼요.",
    retake: "다시 찍기", photoAlt: "촬영한 로봇", more: "더 알려주고 싶은 게 있나요?", optional: "선택",
    placeholder: "예: 아까는 됐는데 갑자기 안 돼요", inspect: "이 모습으로 함께 살펴보기", loading: "사진과 증상을 함께 보고 있어요.", loadingHelp: "보이는 것부터 하나씩 살펴볼게요…",
    failedRequest: "도움 요청에 실패했어요.", retry: "잠시 후 다시 해 주세요.", fallback: "지금은 교실용 기본 진단으로 함께 살펴보고 있어요.",
    replyTitle: "좋아요, 하나씩 확인해 봐요.", low: "선생님과 같이 보기", looking: "함께 살펴보는 중",
    observation: "관찰", see: "먼저, 이렇게 보여요.", why: "왜 그럴까?", cause: "어떤 까닭이 가장 가까울까요?", hypothesisHelp: "하나를 골라 보는 것도 멋진 가설이에요.",
    dontKnow: "아직 잘 모르겠어요", experiment: "실험", oneThing: "이제 딱 한 가지만 바꿔 봐요.", tryThen: "직접 해본 뒤 결과를 알려주세요.", worked: "됐어요!", failed: "안 됐어요",
    resolved: <>됐어요! 우리가 직접<br /><em>원인을 찾아냈어요.</em></>, resolvedBody: <>이 실험은 선생님 대시보드에도 기록됐어요.<br />발표할 때 “무엇을 바꿨는지” 꼭 이야기해 주세요.</>,
    todayLine: "오늘의 한 문장", reflection: <>“한 번에 한 가지만 바꾸면,<br />무엇이 원인이었는지 알 수 있다.”</>, newHelp: "새로운 도움 요청하기",
    footer: "오늘 막혔던 순간도 모두 멋진 실험 기록이에요.", teacher: "선생님 화면",
    selfCheck: "우리 모둠 자기 점검", checks: ["설계 확정", "배선 연결", "구조 만들기"],
  },
  en: {
    group: "Group", saving: "Recording", journey: "Today’s journey", steps: ["Cheer-bot", "Design", "Build", "Improve", "Present"],
    hero: <>Getting stuck is not failure.<br /><em>It means you are close to a discovery.</em></>,
    heroBody: <>Show us what looks strange in a photo.<br />We will find the next experiment—not hand you the answer.</>,
    help: "Ask for help", takePhoto: "Take a photo of your robot", noPhoto: "Choose a symptom without a photo", history: "experiments recorded by your group today",
    describe: "What is happening?", pick: "Choose the closest match.", pickHelp: "It does not need to be perfect. Pick what you can observe right now.",
    retake: "Retake", photoAlt: "Photo of the robot", more: "Anything else you want to tell us?", optional: "Optional",
    placeholder: "Example: It worked before, then suddenly stopped", inspect: "Look at this with me", loading: "Looking at the photo and symptom together.", loadingHelp: "Let’s begin with what we can see…",
    failedRequest: "The help request did not work.", retry: "Please try again in a moment.", fallback: "Using the classroom diagnosis guide for this step.",
    replyTitle: "Good—let’s check one thing at a time.", low: "Look with a teacher", looking: "Investigating together",
    observation: "Observation", see: "First, this is what I notice.", why: "Why might this happen?", cause: "Which cause seems closest?", hypothesisHelp: "Choosing one is already a strong hypothesis.",
    dontKnow: "I’m not sure yet", experiment: "Experiment", oneThing: "Now change just one thing.", tryThen: "Try it, then tell us what happened.", worked: "It worked!", failed: "Not yet",
    resolved: <>It worked! You found<br /><em>the cause yourselves.</em></>, resolvedBody: <>This experiment is now in your teacher’s dashboard.<br />During your presentation, explain what you changed.</>,
    todayLine: "Today’s takeaway", reflection: <>“Change only one thing at a time,<br />and the cause becomes visible.”</>, newHelp: "Ask for help again",
    footer: "Every stuck moment can become a great experiment record.", teacher: "Teacher dashboard",
    selfCheck: "Our self-check", checks: ["Design set", "Wiring connected", "Structure built"],
  },
} as const;

function groupNumber(groupId: string) { return Number(groupId.split("-")[1]); }
function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const scale = Math.min(1, 800 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("Could not prepare the photo."));
        return;
      }
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.7);
      URL.revokeObjectURL(objectUrl);
      resolve(dataUrl);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not read the photo."));
    };
    image.src = objectUrl;
  });
}

export function StudentWorkspace({ group, initialLogs, locale, classId }: { group: GroupState; initialLogs: Interaction[]; locale: Locale; classId: string }) {
  const c = COPY[locale];
  const [groupState, setGroupState] = useState(group);
  const [phase, setPhase] = useState<Phase>("idle");
  const [photoDataUrl, setPhotoDataUrl] = useState<string>();
  const [symptom, setSymptom] = useState<Symptom>();
  const [studentText, setStudentText] = useState("");
  const [interaction, setInteraction] = useState<Interaction>();
  const [selectedHypothesis, setSelectedHypothesis] = useState<number | "dont_know">();
  const [notice, setNotice] = useState<string>();
  const [historyCount, setHistoryCount] = useState(initialLogs.length);
  const cameraInput = useRef<HTMLInputElement>(null);

  async function onPhoto(file?: File) { if (!file) return; setPhotoDataUrl(await fileToDataUrl(file)); setPhase("symptom"); }
  async function requestHelp(continueSymptom?: Symptom) {
    const selected = continueSymptom ?? symptom;
    if (!selected) return;
    setPhase("loading"); setNotice(undefined);
    try {
      const response = await fetch("/api/help", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ classId, groupId: groupState.groupId, symptom: selected, studentText, locale, photoDataUrl: continueSymptom ? undefined : photoDataUrl }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || c.failedRequest);
      setInteraction(body.interaction); setSelectedHypothesis(undefined); setHistoryCount((count) => count + 1);
      if (body.usedFallback) setNotice(c.fallback);
      setPhase("reply");
    } catch (error) { setNotice(error instanceof Error ? error.message : c.retry); setPhase("symptom"); }
  }
  async function chooseHypothesis(choice: number | "dont_know") {
    if (!interaction) return;
    setSelectedHypothesis(choice);
    await fetch("/api/interaction", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ classId, interactionId: interaction.id, selectedHypothesis: choice }) });
  }
  async function recordResult(result: "worked" | "failed") {
    if (!interaction || !symptom) return;
    await fetch("/api/interaction", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ classId, interactionId: interaction.id, experimentResult: result }) });
    if (result === "worked") setPhase("resolved"); else await requestHelp(symptom);
  }
  function reset() { setPhase("idle"); setPhotoDataUrl(undefined); setSymptom(undefined); setStudentText(""); setInteraction(undefined); setSelectedHypothesis(undefined); setNotice(undefined); }
  async function toggleChecklist(key: keyof BuildChecklist) {
    const checklist = {
      designConfirmed: false,
      wiringConnected: false,
      structureBuilt: false,
      ...groupState.checklist,
      [key]: !groupState.checklist?.[key],
    };
    setGroupState((current) => ({ ...current, checklist }));
    const response = await fetch("/api/groups/checklist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ classId, groupId: groupState.groupId, checklist }) });
    if (response.ok) setGroupState((await response.json()).group);
  }
  const stageIndex = ["assemble_kit", "design", "build", "iterate", "present"].indexOf(groupState.currentStage);

  if (!groupState.blueprint) return <GroupOnboarding group={groupState} classId={classId} locale={locale} onComplete={setGroupState} />;

  return (
    <main className="student-page">
      <header className="student-header">
        <Link className="student-brand" href={withLocale("/", locale)}><span className="brand-mini">✦</span>Maker TA</Link>
        <div className="student-group"><b>{groupState.groupName || (locale === "en" ? `${c.group} ${groupNumber(groupState.groupId)}` : `${groupNumber(groupState.groupId)}${c.group}`)}</b><span>{blueprintLabel(groupState.blueprint, locale)}</span></div>
        <span className="saved-indicator"><i />{c.saving}</span>
      </header>
      <div className="student-stagebar"><span>{c.journey}</span><div className="student-steps">{c.steps.map((label, index) => <div className={index < stageIndex ? "complete" : index === stageIndex ? "current" : ""} key={label}><i>{index < stageIndex ? "✓" : index + 1}</i><span>{label}</span></div>)}</div><b>{STAGE_LABELS_I18N[locale][groupState.currentStage]}</b></div>
      <div className="self-check-strip"><span>{c.selfCheck}</span>{(["designConfirmed", "wiringConnected", "structureBuilt"] as const).map((key, index) => <label key={key}><input type="checkbox" checked={Boolean(groupState.checklist?.[key])} onChange={() => toggleChecklist(key)} /><i>{groupState.checklist?.[key] ? "✓" : ""}</i>{c.checks[index]}</label>)}</div>

      <section className="student-content">
        {phase === "idle" && <div className="help-hero">
          <div className="help-visual" aria-hidden="true"><div className="photo-corners"><i /><i /><i /><i /></div><span className="robot-face">• ᴗ •</span><div className="scan-line" /></div>
          <p className="eyebrow">WHEN YOU&apos;RE STUCK</p><h1>{c.hero}</h1><p>{c.heroBody}</p>
          <input ref={cameraInput} className="visually-hidden" type="file" accept="image/*" capture="environment" onChange={(event) => onPhoto(event.target.files?.[0])} />
          <button className="camera-button" onClick={() => cameraInput.current?.click()}><span className="camera-icon" aria-hidden="true">▣</span><span>{c.help}<small>{c.takePhoto}</small></span><b aria-hidden="true">→</b></button>
          <button className="text-button" onClick={() => setPhase("symptom")}>{c.noPhoto}</button>
          {historyCount > 0 && <span className="history-note">{locale === "en" ? `${historyCount} ${c.history}` : `${c.history} ${historyCount}개`}</span>}
        </div>}

        {phase === "symptom" && <div className="student-panel symptom-panel">
          <div className="panel-kicker"><span>1</span>{c.describe}</div><h1>{c.pick}</h1><p>{c.pickHelp}</p>
          <div className="symptom-layout">
            {photoDataUrl && <div className="photo-preview"><img src={photoDataUrl} alt={c.photoAlt} /><button onClick={() => cameraInput.current?.click()}>{c.retake}</button></div>}
            <div className="symptom-grid">{SYMPTOMS.map((item) => <button className={symptom === item.id ? "selected" : ""} key={item.id} onClick={() => setSymptom(item.id)}><span aria-hidden="true">{item.icon}</span><b>{SYMPTOM_LABELS_I18N[locale][item.id]}</b><i>{symptom === item.id ? "✓" : ""}</i></button>)}</div>
          </div>
          <label className="student-note"><span>{c.more} <small>{c.optional}</small></span><input maxLength={80} value={studentText} onChange={(event) => setStudentText(event.target.value)} placeholder={c.placeholder} /></label>
          {notice && <p className="notice">{notice}</p>}<button className="button button-primary button-wide" disabled={!symptom} onClick={() => requestHelp()}>{c.inspect} <span>→</span></button>
        </div>}

        {phase === "loading" && <div className="thinking-state"><div className="thinking-orbit"><span>✦</span><i /><i /><i /></div><p className="eyebrow">LOOKING CLOSELY</p><h1>{c.loading}</h1><p>{c.loadingHelp}</p></div>}

        {phase === "reply" && interaction && <div className="reply-shell">
          <div className="reply-heading"><div><p className="eyebrow">LET&apos;S INVESTIGATE</p><h1>{c.replyTitle}</h1></div><span className={`confidence confidence-${interaction.aiResponse.confidence}`}>{interaction.aiResponse.confidence === "low" ? c.low : c.looking}</span></div>
          {notice && <p className="notice compact">{notice}</p>}
          <section className="socratic-block observation-block"><div className="block-number">01</div><div><span className="block-label">{c.observation}</span><h2>{c.see}</h2><p>{interaction.aiResponse.observation}</p></div></section>
          <section className="socratic-block hypothesis-block"><div className="block-number">02</div><div className="block-body"><span className="block-label">{c.why}</span><h2>{c.cause}</h2><p className="block-help">{c.hypothesisHelp}</p><div className="hypothesis-list">
            {interaction.aiResponse.hypothesisChoices.map((choice, index) => <button className={selectedHypothesis === index ? "selected" : ""} onClick={() => chooseHypothesis(index)} key={choice}><span>{String.fromCharCode(65 + index)}</span><b>{choice}</b><i>{selectedHypothesis === index ? "✓" : ""}</i></button>)}
            <button className={`dont-know ${selectedHypothesis === "dont_know" ? "selected" : ""}`} onClick={() => chooseHypothesis("dont_know")}><span>?</span><b>{c.dontKnow}</b><i>{selectedHypothesis === "dont_know" ? "✓" : ""}</i></button>
          </div></div></section>
          <section className={`socratic-block experiment-block ${selectedHypothesis === undefined ? "locked" : ""}`}><div className="block-number">03</div><div className="block-body"><span className="block-label">{c.experiment}</span><h2>{c.oneThing}</h2><div className="experiment-card"><span aria-hidden="true">⚗</span><p>{interaction.aiResponse.nextExperiment}</p></div><p className="try-note">{c.tryThen}</p><div className="result-buttons"><button disabled={selectedHypothesis === undefined} onClick={() => recordResult("worked")} className="worked"><span>✓</span>{c.worked}</button><button disabled={selectedHypothesis === undefined} onClick={() => recordResult("failed")} className="failed"><span>↻</span>{c.failed}</button></div></div></section>
        </div>}

        {phase === "resolved" && <div className="resolved-state"><div className="success-burst"><span>✓</span><i /><i /><i /><i /></div><p className="eyebrow">EXPERIMENT COMPLETE</p><h1>{c.resolved}</h1><p>{c.resolvedBody}</p><div className="reflection-card"><span>{c.todayLine}</span><b>{c.reflection}</b></div><button className="button button-primary button-large" onClick={reset}>{c.newHelp} <span>→</span></button></div>}
      </section>
      <footer className="student-footer"><span>{c.footer}</span><Link href={withClassLocale("/teacher", locale, classId)}>{c.teacher}</Link></footer>
    </main>
  );
}
