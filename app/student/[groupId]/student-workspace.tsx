"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { STAGE_LABELS, SYMPTOMS } from "@/lib/constants";
import type { GroupState, Interaction, Symptom } from "@/lib/types";

type Phase = "idle" | "symptom" | "loading" | "reply" | "resolved";

function groupNumber(groupId: string) {
  return Number(groupId.split("-")[1]);
}

function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function StudentWorkspace({ group, initialLogs }: { group: GroupState; initialLogs: Interaction[] }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [photoDataUrl, setPhotoDataUrl] = useState<string>();
  const [symptom, setSymptom] = useState<Symptom>();
  const [studentText, setStudentText] = useState("");
  const [interaction, setInteraction] = useState<Interaction>();
  const [selectedHypothesis, setSelectedHypothesis] = useState<number | "dont_know">();
  const [notice, setNotice] = useState<string>();
  const [historyCount, setHistoryCount] = useState(initialLogs.length);
  const cameraInput = useRef<HTMLInputElement>(null);

  async function onPhoto(file?: File) {
    if (!file) return;
    setPhotoDataUrl(await fileToDataUrl(file));
    setPhase("symptom");
  }

  async function requestHelp(continueSymptom?: Symptom) {
    const selected = continueSymptom ?? symptom;
    if (!selected) return;
    setPhase("loading");
    setNotice(undefined);
    try {
      const response = await fetch("/api/help", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupId: group.groupId, symptom: selected, studentText, photoDataUrl: continueSymptom ? undefined : photoDataUrl }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "도움 요청에 실패했어요.");
      setInteraction(body.interaction);
      setSelectedHypothesis(undefined);
      setHistoryCount((count) => count + 1);
      if (body.usedFallback) setNotice("지금은 교실용 기본 진단으로 함께 살펴보고 있어요.");
      setPhase("reply");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "잠시 후 다시 해 주세요.");
      setPhase("symptom");
    }
  }

  async function chooseHypothesis(choice: number | "dont_know") {
    if (!interaction) return;
    setSelectedHypothesis(choice);
    await fetch("/api/interaction", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ interactionId: interaction.id, selectedHypothesis: choice }),
    });
  }

  async function recordResult(result: "worked" | "failed") {
    if (!interaction || !symptom) return;
    await fetch("/api/interaction", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ interactionId: interaction.id, experimentResult: result }),
    });
    if (result === "worked") {
      setPhase("resolved");
    } else {
      await requestHelp(symptom);
    }
  }

  function reset() {
    setPhase("idle");
    setPhotoDataUrl(undefined);
    setSymptom(undefined);
    setStudentText("");
    setInteraction(undefined);
    setSelectedHypothesis(undefined);
    setNotice(undefined);
  }

  const stageIndex = ["assemble_kit", "design", "build", "iterate", "present"].indexOf(group.currentStage);

  return (
    <main className="student-page">
      <header className="student-header">
        <Link className="student-brand" href="/"><span className="brand-mini">✦</span>Maker TA</Link>
        <div className="student-group"><b>{groupNumber(group.groupId)}모둠</b><span>{group.blueprint}</span></div>
        <span className="saved-indicator"><i />기록 중</span>
      </header>

      <div className="student-stagebar">
        <span>오늘의 여정</span>
        <div className="student-steps">
          {["응원봇", "설계", "만들기", "고쳐 만들기", "발표"].map((label, index) => (
            <div className={index < stageIndex ? "complete" : index === stageIndex ? "current" : ""} key={label}><i>{index < stageIndex ? "✓" : index + 1}</i><span>{label}</span></div>
          ))}
        </div>
        <b>{STAGE_LABELS[group.currentStage]}</b>
      </div>

      <section className="student-content">
        {phase === "idle" && (
          <div className="help-hero">
            <div className="help-visual" aria-hidden="true">
              <div className="photo-corners"><i /><i /><i /><i /></div>
              <span className="robot-face">• ᴗ •</span>
              <div className="scan-line" />
            </div>
            <p className="eyebrow">WHEN YOU&apos;RE STUCK</p>
            <h1>막힌 건 실패가 아니라,<br /><em>발견 직전의 신호</em>예요.</h1>
            <p>어디가 이상한지 사진으로 보여주세요.<br />정답 대신, 우리가 해볼 다음 실험을 함께 찾을게요.</p>
            <input ref={cameraInput} className="visually-hidden" type="file" accept="image/*" capture="environment" onChange={(event) => onPhoto(event.target.files?.[0])} />
            <button className="camera-button" onClick={() => cameraInput.current?.click()}><span className="camera-icon" aria-hidden="true">▣</span><span>도움 요청하기<small>로봇 사진을 찍어요</small></span><b aria-hidden="true">→</b></button>
            <button className="text-button" onClick={() => setPhase("symptom")}>사진 없이 증상부터 고르기</button>
            {historyCount > 0 && <span className="history-note">오늘 우리 모둠의 실험 기록 {historyCount}개</span>}
          </div>
        )}

        {phase === "symptom" && (
          <div className="student-panel symptom-panel">
            <div className="panel-kicker"><span>1</span>지금 어떤 모습인가요?</div>
            <h1>가장 비슷한 걸 하나 골라주세요.</h1>
            <p>정확하지 않아도 괜찮아요. 관찰한 그대로 고르면 돼요.</p>
            <div className="symptom-layout">
              {photoDataUrl && <div className="photo-preview"><img src={photoDataUrl} alt="촬영한 로봇" /><button onClick={() => cameraInput.current?.click()}>다시 찍기</button></div>}
              <div className="symptom-grid">
                {SYMPTOMS.map((item) => (
                  <button className={symptom === item.id ? "selected" : ""} key={item.id} onClick={() => setSymptom(item.id)}><span aria-hidden="true">{item.icon}</span><b>{item.label}</b><i>{symptom === item.id ? "✓" : ""}</i></button>
                ))}
              </div>
            </div>
            <label className="student-note"><span>더 알려주고 싶은 게 있나요? <small>선택</small></span><input maxLength={80} value={studentText} onChange={(event) => setStudentText(event.target.value)} placeholder="예: 아까는 됐는데 갑자기 안 돼요" /></label>
            {notice && <p className="notice">{notice}</p>}
            <button className="button button-primary button-wide" disabled={!symptom} onClick={() => requestHelp()}>이 모습으로 함께 살펴보기 <span>→</span></button>
          </div>
        )}

        {phase === "loading" && (
          <div className="thinking-state"><div className="thinking-orbit"><span>✦</span><i /><i /><i /></div><p className="eyebrow">LOOKING CLOSELY</p><h1>사진과 증상을 함께 보고 있어요.</h1><p>보이는 것부터 하나씩 살펴볼게요…</p></div>
        )}

        {phase === "reply" && interaction && (
          <div className="reply-shell">
            <div className="reply-heading"><div><p className="eyebrow">LET&apos;S INVESTIGATE</p><h1>좋아요, 하나씩 확인해 봐요.</h1></div><span className={`confidence confidence-${interaction.aiResponse.confidence}`}>{interaction.aiResponse.confidence === "low" ? "선생님과 같이 보기" : "함께 살펴보는 중"}</span></div>
            {notice && <p className="notice compact">{notice}</p>}
            <section className="socratic-block observation-block"><div className="block-number">01</div><div><span className="block-label">관찰</span><h2>먼저, 이렇게 보여요.</h2><p>{interaction.aiResponse.observation}</p></div></section>
            <section className="socratic-block hypothesis-block"><div className="block-number">02</div><div className="block-body"><span className="block-label">왜 그럴까?</span><h2>어떤 까닭이 가장 가까울까요?</h2><p className="block-help">하나를 골라 보는 것도 멋진 가설이에요.</p><div className="hypothesis-list">
              {interaction.aiResponse.hypothesisChoices.map((choice, index) => <button className={selectedHypothesis === index ? "selected" : ""} onClick={() => chooseHypothesis(index)} key={choice}><span>{String.fromCharCode(65 + index)}</span><b>{choice}</b><i>{selectedHypothesis === index ? "✓" : ""}</i></button>)}
              <button className={`dont-know ${selectedHypothesis === "dont_know" ? "selected" : ""}`} onClick={() => chooseHypothesis("dont_know")}><span>?</span><b>아직 잘 모르겠어요</b><i>{selectedHypothesis === "dont_know" ? "✓" : ""}</i></button>
            </div></div></section>
            <section className={`socratic-block experiment-block ${selectedHypothesis === undefined ? "locked" : ""}`}><div className="block-number">03</div><div className="block-body"><span className="block-label">실험</span><h2>이제 딱 한 가지만 바꿔 봐요.</h2><div className="experiment-card"><span aria-hidden="true">⚗</span><p>{interaction.aiResponse.nextExperiment}</p></div><p className="try-note">직접 해본 뒤 결과를 알려주세요.</p><div className="result-buttons"><button disabled={selectedHypothesis === undefined} onClick={() => recordResult("worked")} className="worked"><span>✓</span>됐어요!</button><button disabled={selectedHypothesis === undefined} onClick={() => recordResult("failed")} className="failed"><span>↻</span>안 됐어요</button></div></div></section>
          </div>
        )}

        {phase === "resolved" && (
          <div className="resolved-state"><div className="success-burst"><span>✓</span><i /><i /><i /><i /></div><p className="eyebrow">EXPERIMENT COMPLETE</p><h1>됐어요! 우리가 직접<br /><em>원인을 찾아냈어요.</em></h1><p>이 실험은 선생님 대시보드에도 기록됐어요.<br />발표할 때 “무엇을 바꿨는지” 꼭 이야기해 주세요.</p><div className="reflection-card"><span>오늘의 한 문장</span><b>“한 번에 한 가지만 바꾸면,<br />무엇이 원인이었는지 알 수 있다.”</b></div><button className="button button-primary button-large" onClick={reset}>새로운 도움 요청하기 <span>→</span></button></div>
        )}
      </section>
      <footer className="student-footer"><span>오늘 막혔던 순간도 모두 멋진 실험 기록이에요.</span><Link href="/teacher">선생님 화면</Link></footer>
    </main>
  );
}
