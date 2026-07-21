# Maker TA

[English](README.md) | [한국어](README.ko.md)

열린 메이킹 수업을 위한 소크라테스식 AI 조교와 교사용 실시간 대시보드 프로토타입입니다.

첫 화면의 `한국어 / EN` 스위치로 학생 화면, 교사 대시보드, AI 응답까지 언어를 전환할 수 있습니다.

## GPT-5.6과 Codex 활용 방식

GPT-5.6은 아이들의 추측과 그다음에 일어난 일을 실제 실험과 교사가 바로 활용할 수 있는 개입 신호로 바꿉니다. Codex는 기획 명세부터 구현과 테스트까지 프로토타입 개발 전 과정을 함께했습니다.

## 실행

Node.js 22.13 이상이 필요합니다.

```bash
npm install
cp .env.example .env.local
npm run dev
```

OpenAI 연결 없이도 모든 화면과 수업 흐름은 교실용 기본 진단으로 동작합니다. 실제 사진 진단을 사용하려면 `.env.local`의 `OPENAI_API_KEY`를 설정하세요.

- 교사용 대시보드: `http://localhost:3000/teacher`
- 학생용 1모둠 태블릿: `http://localhost:3000/student/group-1`
- 2–12모둠: URL의 마지막 모둠 번호만 바꾸면 됩니다.

## 데모 흐름

1. `/teacher`에서 12개 모둠의 현재 상태와 개입 알림을 확인합니다.
2. 별도 창에서 `/student/group-1`을 열고 사진 또는 증상으로 도움을 요청합니다.
3. 가설을 고르고 실험 결과를 누르면 교사 화면이 5초 이내 갱신됩니다.
4. 교사 화면의 `발표 준비`를 누르면 실제 상호작용 기록에서 12개 모둠의 `오늘의 유형`이 생성됩니다.

## 데이터와 AI

- `lib/types.ts`: 핵심 데이터 모델
- `scripts/generate-seed.mjs`: 90분 수업 기준 시드 생성기
- `data/seed.json`: 12개 모둠, 52개 상호작용의 초기 상태
- `lib/ai.ts`: GPT-5.6 Responses API, 이미지 입력, 엄격한 JSON 스키마
- `lib/store.ts`: 데모용 메모리 상태, 에스컬레이션, 교사 알림, 배지 생성

시드를 다시 만들려면 다음을 실행하세요.

```bash
node scripts/generate-seed.mjs
```

## 확인

```bash
npm test
npm run lint
```

이 빌드는 해커톤 데모를 위한 단일 수업·무인증 프로토타입입니다. 런타임 상태는 서버 재시작 시 시드로 돌아갑니다.
