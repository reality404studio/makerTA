import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const workerUrl = new URL("../dist/server/index.js", import.meta.url);
workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
const { default: worker } = await import(workerUrl.href);

const env = {
  ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) },
};
const ctx = { waitUntil() {}, passThroughOnException() {} };

test("server-renders the Maker TA launcher", async () => {
  const response = await worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    env,
    ctx,
  );
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  const html = await response.text();
  assert.match(html, /Maker TA/);
  assert.match(html, /답 대신 다음 한 걸음/);
  assert.match(html, /샘플 수업 둘러보기/);
  assert.match(html, /새 수업 시작하기/);
  assert.match(html, /href="\/teacher\?lang=ko"/);
  assert.match(html, /href="\/student\/group-1\?lang=ko"/);
  assert.match(html, /href="\/\?lang=en"/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton/);
});

test("English mode carries from the launcher into both app surfaces", async () => {
  const [homeResponse, teacherResponse, studentResponse] = await Promise.all([
    worker.fetch(new Request("http://localhost/?lang=en", { headers: { accept: "text/html" } }), env, ctx),
    worker.fetch(new Request("http://localhost/teacher?lang=en", { headers: { accept: "text/html" } }), env, ctx),
    worker.fetch(new Request("http://localhost/student/group-1?lang=en", { headers: { accept: "text/html" } }), env, ctx),
  ]);
  const [home, teacher, student] = await Promise.all([homeResponse.text(), teacherResponse.text(), studentResponse.text()]);
  assert.match(home, /take the next step—not the answer/);
  assert.match(home, /href="\/teacher\?lang=en"/);
  assert.match(teacher, /What’s happening now/);
  assert.match(teacher, /Where help is needed/);
  assert.match(teacher, /Snapping jaw — dino/);
  assert.match(student, /Getting stuck is not failure/);
  assert.match(student, /Take a photo of your robot/);
});

test("seeded classroom state has the promised demo distribution", async () => {
  const response = await worker.fetch(
    new Request("http://localhost/api/state", { headers: { accept: "application/json" } }),
    env,
    ctx,
  );
  assert.equal(response.status, 200);
  const state = await response.json();
  assert.equal(state.groups.length, 12);
  assert.equal(state.classId, "sample");
  assert.equal(state.settings.teacherCallMinutes, 25);
  assert.equal(state.interactions.length, 52);
  assert.equal(state.buildFormats.length, 8);
  assert.equal(state.interactions.filter((item) => item.groupId === "group-1").length, 0);
  assert.ok(state.interactions.filter((item) => item.studentText).every((item) => item.studentTextEn));
  assert.equal(state.alerts.filter((item) => item.severity === "intervene").length, 2);
  assert.equal(state.alerts.filter((item) => item.severity === "watch").length, 2);
  const alertsByGroup = Object.fromEntries(state.alerts.map((alert) => [alert.groupId, alert.severity]));
  assert.deepEqual(alertsByGroup, {
    "group-2": "intervene",
    "group-3": "watch",
    "group-5": "intervene",
    "group-7": "watch",
  });
  assert.equal(state.groups.find((group) => group.groupId === "group-2")?.activeConcept, "torque");
  assert.equal(state.groups.find((group) => group.groupId === "group-5")?.activeConcept, "circuit");
});

test("a fresh four-group class can onboard a dragon and carry its prediction into diagnosis", async () => {
  const createResponse = await worker.fetch(
    new Request("http://localhost/api/classes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ groupCount: 4, includeLesson1: true, teacherCallMinutes: 10 }),
    }),
    env,
    ctx,
  );
  assert.equal(createResponse.status, 200);
  const created = (await createResponse.json()).state;
  assert.equal(created.groups.length, 4);
  assert.equal(created.settings.teacherCallMinutes, 10);
  assert.equal(created.groups[0].blueprint, "");
  const classId = created.classId;

  const onboardingPage = await worker.fetch(
    new Request(`http://localhost/student/group-1?classId=${encodeURIComponent(classId)}`, { headers: { accept: "text/html" } }),
    env,
    ctx,
  );
  assert.match(await onboardingPage.text(), /우리 모둠 이름은 뭐예요/);

  const suggestResponse = await worker.fetch(
    new Request("http://localhost/api/onboarding/suggest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ classId, groupId: "group-1", idea: "용이요!", locale: "ko" }),
    }),
    env,
    ctx,
  );
  assert.equal(suggestResponse.status, 200);
  const suggestion = await suggestResponse.json();
  assert.deepEqual(suggestion.formatIds, ["jaw", "wings"]);
  assert.match(suggestion.question, /용|턱|날개/);

  const answers = [
    { questionId: "moving_part", question: "어느 부분이 움직이나요?", answerId: "unknown", answer: "아직 모르겠어요", unknown: true },
    { questionId: "servo_position", question: "서보는 어디에 놓이나요?", answerId: "base_frame", answer: "움직이지 않는 바닥 뼈대에 놓아요", unknown: false },
    { questionId: "support", question: "움직이는 부분을 무엇이 받쳐 주나요?", answerId: "unknown", answer: "아직 모르겠어요", unknown: true },
    { questionId: "return", question: "무엇이 처음 자리로 돌아오게 하나요?", answerId: "planned_return", answer: "고무줄이 턱을 다시 당겨요", unknown: false },
  ];
  const completeResponse = await worker.fetch(
    new Request("http://localhost/api/onboarding/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ classId, groupId: "group-1", groupName: "불꽃 용", idea: "용이요!", formatId: "jaw", answers, locale: "ko" }),
    }),
    env,
    ctx,
  );
  assert.equal(completeResponse.status, 200);
  const onboarded = (await completeResponse.json()).group;
  assert.equal(onboarded.designRisk, true);
  assert.match(onboarded.blueprint, /딱딱거리는 턱.*용/);

  const teacherResponse = await worker.fetch(
    new Request(`http://localhost/teacher?classId=${encodeURIComponent(classId)}`, { headers: { accept: "text/html" } }),
    env,
    ctx,
  );
  assert.match(await teacherResponse.text(), /설계 흔들림/);
  const studentResponse = await worker.fetch(
    new Request(`http://localhost/student/group-1?classId=${encodeURIComponent(classId)}`, { headers: { accept: "text/html" } }),
    env,
    ctx,
  );
  const studentHtml = await studentResponse.text();
  assert.doesNotMatch(studentHtml, /설계 흔들림/);
  assert.match(studentHtml, /우리 모둠 자기 점검/);

  const checklistResponse = await worker.fetch(
    new Request("http://localhost/api/groups/checklist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ classId, groupId: "group-1", checklist: { designConfirmed: true, wiringConnected: false, structureBuilt: false } }),
    }),
    env,
    ctx,
  );
  assert.equal(checklistResponse.status, 200);

  const photoDataUrl = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";
  const helpResponse = await worker.fetch(
    new Request("http://localhost/api/help", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ classId, groupId: "group-1", symptom: "no_return", photoDataUrl, locale: "ko" }),
    }),
    env,
    ctx,
  );
  assert.equal(helpResponse.status, 200);
  const help = await helpResponse.json();
  assert.match(help.promptContext, /용.*딱딱거리는 턱/);
  assert.match(help.promptContext, /설계 예측 기록/);
  assert.match(help.promptContext, /아직 배선을 연결하는 중/);
  assert.equal(help.interaction.photoUrl, photoDataUrl);
});

test("an off-concept follow-up preserves the original stuck clock and red alert", async () => {
  const beforeResponse = await worker.fetch(new Request("http://localhost/api/state"), env, ctx);
  const before = await beforeResponse.json();
  const beforeGroup = before.groups.find((group) => group.groupId === "group-2");
  assert.equal(beforeGroup.activeConcept, "torque");
  assert.equal(before.alerts.find((alert) => alert.groupId === "group-2")?.severity, "intervene");

  const helpResponse = await worker.fetch(
    new Request("http://localhost/api/help", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ groupId: "group-2", symptom: "sagging" }),
    }),
    env,
    ctx,
  );
  assert.equal(helpResponse.status, 200);
  const help = await helpResponse.json();
  assert.equal(help.interaction.conceptTags[0], "center_of_mass");

  const afterResponse = await worker.fetch(new Request("http://localhost/api/state"), env, ctx);
  const after = await afterResponse.json();
  const afterGroup = after.groups.find((group) => group.groupId === "group-2");
  assert.equal(afterGroup.activeConcept, "torque");
  assert.equal(afterGroup.stuckSince, beforeGroup.stuckSince);
  assert.equal(after.alerts.find((alert) => alert.groupId === "group-2")?.severity, "intervene");
});

test("student help works without an API key and keeps three hypotheses", async () => {
  const response = await worker.fetch(
    new Request("http://localhost/api/help", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        groupId: "group-1",
        symptom: "sagging",
        studentText: "머리가 앞으로 기울어요",
      }),
    }),
    env,
    ctx,
  );
  assert.equal(response.status, 200);
  const payload = await response.json();
  assert.equal(payload.usedFallback, true);
  assert.equal(payload.interaction.aiResponse.hypothesisChoices.length, 3);
  assert.ok(payload.interaction.conceptTags.length >= 1);
  assert.ok(payload.interaction.conceptTags.length <= 2);
});

test("English student help returns an English Socratic fallback", async () => {
  const response = await worker.fetch(
    new Request("http://localhost/api/help", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ groupId: "group-1", symptom: "no_return", locale: "en" }),
    }),
    env,
    ctx,
  );
  assert.equal(response.status, 200);
  const payload = await response.json();
  assert.equal(payload.usedFallback, true);
  assert.match(payload.interaction.aiResponse.observation, /force|return|start/i);
  assert.equal(payload.interaction.aiResponse.hypothesisChoices.length, 3);
  assert.match(payload.interaction.aiResponse.nextExperiment, /power|part|hand|return/i);
});

test("live help keeps the bounded photo data URL on the interaction", async () => {
  const photoDataUrl = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";
  const response = await worker.fetch(
    new Request("http://localhost/api/help", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ groupId: "group-1", symptom: "wrong_direction", photoDataUrl }),
    }),
    env,
    ctx,
  );
  assert.equal(response.status, 200);
  const payload = await response.json();
  assert.equal(payload.interaction.photoUrl, photoDataUrl);
});

test("badge generation falls back to all 12 rule-based badges without a key", async () => {
  const response = await worker.fetch(
    new Request("http://localhost/api/badges", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locale: "en" }),
    }),
    env,
    ctx,
  );
  assert.equal(response.status, 200);
  const payload = await response.json();
  assert.equal(payload.usedFallback, true);
  assert.equal(payload.badges.length, 12);
  const groupFour = payload.badges.find((item) => item.groupId === "group-4");
  assert.equal(groupFour.badge.archetype, "뜻밖의 발견자");
  assert.match(groupFour.badge.evidence, /반대 움직임/);
});

test("student reflection prototype ships all eight stable, accessible badge assets", async () => {
  const ids = [
    "idea-spark",
    "build-explorer",
    "debug-detective",
    "brave-rebuilder",
    "team-connector",
    "detail-guardian",
    "story-speaker",
    "imagination-engine",
  ];
  const definitionSource = await readFile(new URL("../lib/student-archetypes.ts", import.meta.url), "utf8");
  assert.match(definitionSource, /source: "prototype-manual"/);
  assert.match(definitionSource, /This is not an evaluation result/);
  assert.match(definitionSource, /박아름다운하늘/);
  for (const id of ids) {
    assert.match(definitionSource, new RegExp(`"${id}"`));
    const svg = await readFile(new URL(`../public/badges/badge-${id}.svg`, import.meta.url), "utf8");
    assert.match(svg, /viewBox="0 0 512 512"/);
    assert.match(svg, /<title id="title">[^<]+<\/title>/);
  }
});
