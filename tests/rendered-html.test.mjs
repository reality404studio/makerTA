import assert from "node:assert/strict";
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
  assert.equal(state.interactions.length, 52);
  assert.equal(state.buildFormats.length, 8);
  assert.equal(state.interactions.filter((item) => item.groupId === "group-1").length, 0);
  assert.equal(state.alerts.filter((item) => item.severity === "intervene").length, 2);
  assert.equal(state.alerts.filter((item) => item.severity === "watch").length, 2);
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
