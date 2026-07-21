# Maker TA

[English](README.md) | [한국어](README.ko.md)

A prototype of a Socratic AI teaching assistant and a real-time teacher dashboard for open-ended maker classes.

Use the `한국어 / EN` switch on the start screen to change the language of the student interface, teacher dashboard, and AI responses.

## How We Used GPT-5.6 and Codex

GPT-5.6 turns the kids’ guesses and what happens into real experiments and teacher cues. Codex carried the prototype from spec to build to testing.

## Getting Started

Node.js 22.13 or later is required.

```bash
npm install
cp .env.example .env.local
npm run dev
```

All screens and classroom flows work with the built-in diagnostics even without an OpenAI connection. To enable real image-based diagnostics, set `OPENAI_API_KEY` in `.env.local`.

- Teacher dashboard: `http://localhost:3000/teacher`
- Group 1 student tablet: `http://localhost:3000/student/group-1`
- Groups 2–12: Change only the group number at the end of the URL.

## Demo Flow

1. Open `/teacher` to monitor the current status and intervention alerts for all 12 groups.
2. In a separate window, open `/student/group-1` and request help using a photo or a symptom description.
3. Select a hypothesis and submit the experiment result. The teacher dashboard updates within five seconds.
4. Select `발표 준비` (`Prepare Presentation`) on the teacher dashboard to generate a `오늘의 유형` (`Today's Archetype`) for each of the 12 groups from their actual interaction history.

## Data and AI

- `lib/types.ts`: Core data models
- `scripts/generate-seed.mjs`: Seed generator for a 90-minute class
- `data/seed.json`: Initial state with 12 groups and 52 interactions
- `lib/ai.ts`: GPT-5.6 Responses API, image input, and strict JSON Schema
- `lib/store.ts`: In-memory demo state, escalations, teacher alerts, and badge generation

To regenerate the seed data, run:

```bash
node scripts/generate-seed.mjs
```

## Verification

```bash
npm test
npm run lint
```

This is a single-class, authentication-free prototype built for a hackathon demo. Runtime state resets to the seed data whenever the server restarts.
