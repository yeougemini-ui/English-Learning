# English Learning — Единая образовательная платформа

Полноценное веб-приложение на React + TypeScript + Vite + Tailwind CSS, объединяющее три взаимосвязанных учебных модуля поверх единой базы из 55 базовых английских глаголов (`src/data/verbs.ts`) и общей системы интервального повторения.

## Быстрый запуск

Требования: Node.js 18+ и npm.

```bash
npm install
npm run dev
```

Проверка типов и production-сборка:

```bash
npm run typecheck
npm run build
npm run preview
```

## Архитектура

- `src/data/verbs.ts` — единый источник данных (55 глаголов: IPA, V1/V2/V3, примеры с вопросами/отрицаниями, грамматические пояснения и короткие диалоги).
- `src/services/storageService.ts` — слой хранения (`StorageRepository` + LocalStorage + JSON экспорт/импорт), готовый к замене на REST API / облачную БД.
- `src/services/progressService.ts` — единый движок интервального повторения (SM-2) и межмодульной приоритизации слабых глаголов.
- `src/services/speechService.ts` — обёртка над Web Speech Synthesis, Web Speech Recognition и проверкой поддержки браузерных API.
- `src/modules/vocabulary/` — карточки 55 глаголов и тренажёр с 7 типами упражнений + режим повторения.
- `src/modules/sentences/` — конструктор предложений (Beginner → Intermediate), вопросы, отрицания, времена и диагностика грамматических ошибок.
- `src/modules/speaking/` — повторение и запись голоса (`MediaRecorder`), аудирование, устные ответы и короткие диалоги с честным fallback при отсутствии `SpeechRecognition`.
